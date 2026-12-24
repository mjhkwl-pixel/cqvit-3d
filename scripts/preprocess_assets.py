#!/usr/bin/env python3
"""
Pure-Python offline preprocessor for Chongqing Vocational Institute of Tourism 3D Campus.
Uses only stdlib + Pillow (no NumPy, no Blender).

Reads reference files from scratch/ref/ and outputs runtime assets to public/data/ & public/textures/:
  - public/data/dem_outer.bin + dem_outer.json  (193x193 Float32, -1350..1350m, 14m spacing)
  - public/data/dem_campus.bin + dem_campus.json (161x261 Float32, x:-200..280, z:-390..390, 3m spacing)
  - public/data/roads_osm.json                  (clipped OSM polylines in ENU meters)
  - public/textures/campus_sat.jpg              (1024x1536 shadow-lifted Esri z=18)
  - public/textures/outer_sat.jpg               (1024x1024 stitched Esri z=17)
  - public/textures/emblem.jpg                  (256x256 official school emblem)
"""
import json
import math
import os
import struct
from PIL import Image, ImageEnhance, ImageFilter

REF_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/ddc079fb-59d3-40fe-aa74-7b5a1795aec5/scratch/ref"
OUT_ROOT = "/home/antigravity/cqvit-3d"
DATA_DIR = os.path.join(OUT_ROOT, "public", "data")
TEX_DIR = os.path.join(OUT_ROOT, "public", "textures")
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(TEX_DIR, exist_ok=True)

with open(os.path.join(REF_DIR, "mosaic_meta.json"), "r", encoding="utf-8") as f:
    meta = json.load(f)

lat0 = meta["origin"]["lat"]
lon0 = meta["origin"]["lon"]
m_per_lat = meta["origin"]["m_per_lat"]
m_per_lon = meta["origin"]["m_per_lon"]

# --- 1. Decode 3x3 Terrarium DEM (z=15) ---
dz = 15
dx0, dy0 = 26287, 13569
dem_img = Image.new("RGB", (3 * 256, 3 * 256))
for dx in range(3):
    for dy in range(3):
        p = os.path.join(REF_DIR, f"dem_15_{dx0+dx}_{dy0+dy}.png")
        dem_img.paste(Image.open(p).convert("RGB"), (dx * 256, dy * 256))

dw, dh = dem_img.size
dem_px = dem_img.load()
dem_elev = [0.0] * (dw * dh)
for y in range(dh):
    row_off = y * dw
    for x in range(dw):
        r, g, b = dem_px[x, y]
        dem_elev[row_off + x] = (r * 256.0 + g + b / 256.0) - 32768.0

def sample_dem_asl(xm, zm):
    lat = lat0 - zm / m_per_lat
    lon = lon0 + xm / m_per_lon
    n = 2 ** dz
    px = ((lon + 180.0) / 360.0 * n - dx0) * 256.0
    lr = math.radians(lat)
    py = ((1.0 - math.log(math.tan(lr) + 1.0 / math.cos(lr)) / math.pi) / 2.0 * n - dy0) * 256.0
    ix = max(0, min(dw - 2, int(px)))
    iy = max(0, min(dh - 2, int(py)))
    fx = max(0.0, min(1.0, px - ix))
    fy = max(0.0, min(1.0, py - iy))
    v00 = dem_elev[iy * dw + ix]
    v10 = dem_elev[iy * dw + ix + 1]
    v01 = dem_elev[(iy + 1) * dw + ix]
    v11 = dem_elev[(iy + 1) * dw + ix + 1]
    return (v00 * (1 - fx) * (1 - fy) + v10 * fx * (1 - fy) +
            v01 * (1 - fx) * fy + v11 * fx * fy)

elev0 = sample_dem_asl(0.0, 0.0)
print(f"Origin elevation ASL: {elev0:.2f} m")

def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0 + 1e-9)))
    return t * t * (3.0 - 2.0 * t)

# Separable Gaussian blur on a 2D float list
def gaussian_blur_grid(grid, nx, nz, sigma_cells):
    radius = max(1, int(math.ceil(sigma_cells * 2.5)))
    kernel = [math.exp(-(i * i) / (2.0 * sigma_cells * sigma_cells)) for i in range(-radius, radius + 1)]
    ks = sum(kernel)
    kernel = [k / ks for k in kernel]

    tmp = [0.0] * (nx * nz)
    for z in range(nz):
        off = z * nx
        for x in range(nx):
            s = 0.0
            for k_idx, kv in enumerate(kernel):
                xi = x + k_idx - radius
                if xi < 0: xi = 0
                elif xi >= nx: xi = nx - 1
                s += grid[off + xi] * kv
            tmp[off + x] = s

    out = [0.0] * (nx * nz)
    for z in range(nz):
        for x in range(nx):
            s = 0.0
            for k_idx, kv in enumerate(kernel):
                zi = z + k_idx - radius
                if zi < 0: zi = 0
                elif zi >= nz: zi = nz - 1
                s += tmp[zi * nx + x] * kv
            out[z * nx + x] = s
    return out

def bilinear_grid(grid, nx, nz, x_min, x_max, z_min, z_max, xm, zm):
    u = max(0.0, min(1.0, (xm - x_min) / (x_max - x_min))) * (nx - 1)
    v = max(0.0, min(1.0, (zm - z_min) / (z_max - z_min))) * (nz - 1)
    ix = min(nx - 2, int(u)); iz = min(nz - 2, int(v))
    fx = u - ix; fz = v - iz
    return (grid[iz*nx + ix]*(1-fx)*(1-fz) + grid[iz*nx + ix + 1]*fx*(1-fz) +
            grid[(iz+1)*nx + ix]*(1-fx)*fz + grid[(iz+1)*nx + ix + 1]*fx*fz)

# --- 2. Outer DEM (193x193 over -1350..1350m, 14.06m spacing) ---
o_nx, o_nz = 193, 193
o_xmin, o_xmax = -1350.0, 1350.0
o_zmin, o_zmax = -1350.0, 1350.0
outer_grid = []
for j in range(o_nz):
    zm = o_zmin + (o_zmax - o_zmin) * j / (o_nz - 1)
    for i in range(o_nx):
        xm = o_xmin + (o_xmax - o_xmin) * i / (o_nx - 1)
        outer_grid.append(sample_dem_asl(xm, zm) - elev0)

# Very light smoothing (sigma=0.8 cells) to avoid SRTM stairstepping while keeping canyon cliff dramatic
outer_grid = gaussian_blur_grid(outer_grid, o_nx, o_nz, 0.75)

# --- 3. Campus Core DEM (161x261 over x:-200..280, z:-390..390, 3.0m spacing) ---
c_nx, c_nz = 161, 261
c_xmin, c_xmax = -200.0, 280.0
c_zmin, c_zmax = -390.0, 390.0
campus_raw = []
for j in range(c_nz):
    zm = c_zmin + (c_zmax - c_zmin) * j / (c_nz - 1)
    for i in range(c_nx):
        xm = c_xmin + (c_xmax - c_xmin) * i / (c_nx - 1)
        campus_raw.append(sample_dem_asl(xm, zm) - elev0)

# Smooth canopy/rooftop bumps (sigma = 14m / 3m = 4.67 cells)
campus_grid = gaussian_blur_grid(campus_raw, c_nx, c_nz, 4.6)

# Helper to sample current smoothed campus elevation for pad clamping
def pad_height_avg(cx, cz, hw, hd, rot_deg=0.0):
    rad = math.radians(rot_deg)
    ca, sa = math.cos(rad), math.sin(rad)
    vals = []
    for sy in (-0.6, 0.0, 0.6):
        for sx in (-0.6, 0.0, 0.6):
            lx = sx * hw; lz = sy * hd
            wx = cx + lx * ca - lz * sa
            wz = cz + lx * sa + lz * ca
            vals.append(bilinear_grid(campus_grid, c_nx, c_nz, c_xmin, c_xmax, c_zmin, c_zmax, wx, wz))
    return sum(vals) / len(vals)

# Architectural terrace pads (cx, cz, hw, hd, rot_cw_deg, target_y_or_None, blend_margin)
# Measured from Esri z=18 & real DEM so every venue/building sits cleanly flat with natural stepped relief.
PADS = [
    # Sports venues (MUST be dead flat with generous margin so zero terrain pokes through!)
    (177, -184, 86, 54, 12, None, 16.0),    # Track & stadium (S01)
    (241, -178, 16, 68, 12, None, 12.0),    # Grandstand matches track!
    (102, -196, 28, 48, 12, None, 11.0),    # North tennis/volleyball courts (S04)
    (49, 8, 34, 39, 12, None, 10.0),        # West basketball courts (S02)
    (110, 10, 22, 52, 13, None, 10.0),      # East basketball courts (S03)

    # Plazas & landmark esplanades (flat, smooth transitions!)
    (24, 348, 52, 24, 0, 1.5, 16.0),        # Main South Gate apron & Xiajiang N Rd (G01)
    (24, 262, 30, 84, 0, 2.0, 14.0),        # South Axis Plaza (P02)
    (24.5, 153, 38, 32, 0, 2.4, 14.0),      # Library pad (B01)
    (24, 97, 36, 30, 0, 2.4, 13.0),         # Library North Plaza (P01)

    # SE Zone (flat terraced pads stepped naturally)
    (125, 292, 32, 24, 4, 3.0, 14.0),       # SE Tower (B02)
    (120, 217, 34, 16, 0, 4.4, 12.0),       # SE Mid (B08b)
    (126, 111, 34, 16, 0, 6.8, 12.0),       # SE North (B08a)

    # East-Central Auditorium & Teaching/Dorm Wings (smooth gentle slope from track!)
    (171, -78, 38, 28, 12, 14.8, 14.0),     # Curved Auditorium (B03) + forecourt
    (169, 13, 32, 14, 13, 10.6, 10.0),      # East Dorm N (B09)
    (161, 58, 32, 14, 13, 8.8, 10.0),       # East Dorm S (B10)

    # 3 Parallel Central Teaching Wings + West Courtyard (gentle unified terrace, NO sharp lump!)
    (68, -128, 36, 16, 15, 15.0, 13.0),     # B04
    (60, -82, 36, 16, 15, 13.0, 13.0),      # B05
    (51, -36, 36, 16, 15, 11.2, 13.0),      # B06
    (16, -58, 18, 46, 12, 12.2, 14.0),      # Skybridge courtyard walkway (smooth!)

    # West Dorm Row (tiered gently down N -> S) + Blue Gym
    (-58, -173, 35, 15, 0, 21.5, 11.0),     # B15 Dorm 1
    (-56, -135, 35, 15, 0, 18.8, 11.0),     # B11 Dorm 2
    (-56, -95, 35, 15, 0, 16.0, 11.0),      # B12 Dorm 3
    (-56, -52, 35, 15, 0, 13.0, 11.0),      # B13 Dorm 4
    (-56, -10, 35, 15, 0, 10.2, 11.0),      # B14 Dorm 5
    (-50, 36, 39, 25, -6, 8.2, 12.0),       # B07 Blue-Roof Gym

    # North Service/Training & NW Cluster
    (39, -319, 52, 16, 2, 20.5, 12.0),      # B16 Blue Shed
    (35, -291, 44, 18, 2, 20.0, 12.0),      # B17 North Training
    (-70, -314, 14, 28, 0, 24.5, 11.0),     # B18a NW L-wing
    (-56, -264, 34, 14, 0, 23.8, 11.0),     # B18b NW Solar wing
    (14, -203, 20, 26, 25, 21.5, 12.0),     # P04 Oval Garden

    # SW Stepped Cluster (candidate C)
    (-52, 212, 42, 14, 0, 3.2, 11.0),       # B20a
    (-40, 248, 44, 15, 5, 2.7, 11.0),       # B20b
    (-36, 292, 42, 15, 5, 2.2, 11.0),       # B20c
    (-118, 79, 20, 34, 36, None, 13.0),     # B21a Off-OSM solar
    (-110, 127, 22, 34, 36, None, 13.0),    # B21b Off-OSM solar
]

# Resolve target heights for None pads from smoothed DEM
resolved_pads = []
for cx, cz, hw, hd, rot, ty, margin in PADS:
    h = ty if ty is not None else pad_height_avg(cx, cz, hw, hd, rot)
    resolved_pads.append((cx, cz, hw, hd, rot, h, margin))
# Force grandstand pad to equal stadium pad
stadium_h = resolved_pads[0][5]
resolved_pads[1] = (resolved_pads[1][0], resolved_pads[1][1], resolved_pads[1][2],
                    resolved_pads[1][3], resolved_pads[1][4], stadium_h, resolved_pads[1][6])
print(f"Track stadium terrace height: {stadium_h:.2f}m rel (ASL {elev0+stadium_h:.1f}m)")

# Apply smooth terraced blending onto campus_grid
for j in range(c_nz):
    zm = c_zmin + (c_zmax - c_zmin) * j / (c_nz - 1)
    for i in range(c_nx):
        xm = c_xmin + (c_xmax - c_xmin) * i / (c_nx - 1)
        idx = j * c_nx + i
        orig_h = campus_grid[idx]
        w_sum = 0.0
        wh_sum = 0.0
        w_max = 0.0
        for cx, cz, hw, hd, rot, th, margin in resolved_pads:
            rad = math.radians(-rot)
            ca, sa = math.cos(rad), math.sin(rad)
            dx = xm - cx; dz_ = zm - cz
            lx = abs(dx * ca - dz_ * sa) - hw
            lz = abs(dx * sa + dz_ * ca) - hd
            dist = math.hypot(max(lx, 0.0), max(lz, 0.0))
            if dist < margin:
                w = 1.0 - smoothstep(0.0, margin, dist)
                w_pow = w * w * (3 - 2 * w)
                # Track & Grandstand get extra dominance so no neighbor ever raises a mound inside the track!
                prio = 8.0 if (cx == 177 and cz == -184) or (cx == 241 and cz == -178) else 1.0
                w_sum += w_pow * prio
                wh_sum += w_pow * prio * th
                if w_pow > w_max: w_max = w_pow
        if w_sum > 0.0:
            target = wh_sum / w_sum
            campus_grid[idx] = orig_h * (1.0 - w_max) + target * w_max

# Blend campus outer edge (28m border) seamlessly into outer_grid so there is zero seam!
for j in range(c_nz):
    zm = c_zmin + (c_zmax - c_zmin) * j / (c_nz - 1)
    for i in range(c_nx):
        xm = c_xmin + (c_xmax - c_xmin) * i / (c_nx - 1)
        edge_d = min(xm - c_xmin, c_xmax - xm, zm - c_zmin, c_zmax - zm)
        if edge_d < 28.0:
            t = smoothstep(0.0, 28.0, edge_d)
            oh = bilinear_grid(outer_grid, o_nx, o_nz, o_xmin, o_xmax, o_zmin, o_zmax, xm, zm)
            idx = j * c_nx + i
            campus_grid[idx] = oh * (1.0 - t) + campus_grid[idx] * t

def write_dem(name, grid, nx, nz, xmin, xmax, zmin, zmax):
    bin_path = os.path.join(DATA_DIR, f"{name}.bin")
    with open(bin_path, "wb") as f:
        f.write(struct.pack(f"<{len(grid)}f", *grid))
    meta_out = {
        "nx": nx, "nz": nz,
        "xMin": xmin, "xMax": xmax,
        "zMin": zmin, "zMax": zmax,
        "minY": round(min(grid), 2), "maxY": round(max(grid), 2),
        "originElevASL": round(elev0, 2),
    }
    with open(os.path.join(DATA_DIR, f"{name}.json"), "w", encoding="utf-8") as f:
        json.dump(meta_out, f, indent=2)
    print(f"Wrote {name}.bin ({len(grid)*4} bytes), Y range [{meta_out['minY']}, {meta_out['maxY']}]m")

write_dem("dem_outer", outer_grid, o_nx, o_nz, o_xmin, o_xmax, o_zmin, o_zmax)
write_dem("dem_campus", campus_grid, c_nx, c_nz, c_xmin, c_xmax, c_zmin, c_zmax)

# --- 4. Shadow-lifted & grass-harmonized campus_sat.jpg (1024x1536) ---
sat_c = Image.open(os.path.join(REF_DIR, "sat_18_clean_campus.png")).convert("RGB")
# Stronger shadow lift on very dark baked satellite shadows + gentle highlight compression
def lift_lut(i):
    t = i / 255.0
    if t < 0.25:
        t = 0.14 + t * 0.85
    else:
        t = t ** 0.92 * 0.94
    return max(0, min(255, int(t * 255)))
lut = [lift_lut(i) for i in range(256)]
sat_c = sat_c.point(lut * 3)
sat_c = ImageEnhance.Color(sat_c).enhance(0.92)
sat_c = ImageEnhance.Brightness(sat_c).enhance(0.84)
sat_c = sat_c.resize((1024, 1536), Image.LANCZOS)
sat_c.save(os.path.join(TEX_DIR, "campus_sat.jpg"), "JPEG", quality=82, optimize=True)
print("Saved campus_sat.jpg", sat_c.size)

# --- 5. Stitch outer_sat.jpg (1024x1024) from 3x3 Esri z=17 tiles (matched tone!) ---
z17 = 17
tx0, ty0 = 105153, 54281
o_sat = Image.new("RGB", (3 * 256, 3 * 256))
for dx in range(3):
    for dy in range(3):
        t = Image.open(os.path.join(REF_DIR, f"sat_17_{tx0+dx}_{ty0+dy}.jpg")).convert("RGB")
        o_sat.paste(t, (dx * 256, dy * 256))

def tile_to_latlon(tx, ty, z):
    n = 2 ** z
    lon = tx / n * 360.0 - 180.0
    lat = math.degrees(math.atan(math.sinh(math.pi * (1.0 - 2.0 * ty / n))))
    return lat, lon

la_nw, lo_nw = tile_to_latlon(tx0, ty0, z17)
la_se, lo_se = tile_to_latlon(tx0 + 3, ty0 + 3, z17)
osat_bounds = {
    "xMin": round((lo_nw - lon0) * m_per_lon, 2),
    "xMax": round((lo_se - lon0) * m_per_lon, 2),
    "zMin": round(-(la_nw - lat0) * m_per_lat, 2),
    "zMax": round(-(la_se - lat0) * m_per_lat, 2),
}
o_sat = o_sat.point(lut * 3)
o_sat = ImageEnhance.Color(o_sat).enhance(0.92)
o_sat = ImageEnhance.Brightness(o_sat).enhance(0.84)
o_sat = o_sat.resize((1024, 1024), Image.LANCZOS)
o_sat.save(os.path.join(TEX_DIR, "outer_sat.jpg"), "JPEG", quality=76, optimize=True)
with open(os.path.join(DATA_DIR, "sat_bounds.json"), "w", encoding="utf-8") as f:
    json.dump({
        "campus": {"xMin": -220, "xMax": 320, "zMin": -420, "zMax": 380},
        "outer": osat_bounds,
    }, f, indent=2)
print("Saved outer_sat.jpg bounds:", osat_bounds)

# --- 6. Official School Emblem ---
emb = Image.open(os.path.join(REF_DIR, "yizhiyouwo.jpg")).convert("RGB")
emb = emb.resize((256, 256), Image.LANCZOS)
emb.save(os.path.join(TEX_DIR, "emblem.jpg"), "JPEG", quality=92)
print("Saved emblem.jpg")

# --- 7. Export Clipped OSM Roads & Campus Boundary ---
with open(os.path.join(REF_DIR, "osm_parsed.json"), "r", encoding="utf-8") as f:
    osm = json.load(f)

roads_out = {"origin": osm["origin"], "boundary": [], "roads": []}
for w in osm["ways"]:
    wid = w["id"]
    tags = w["tags"]
    pts = [[round(p["x"], 2), round(p["z"], 2)] for p in w["points"] if abs(p["x"]) < 1300 and abs(p["z"]) < 1300]
    if len(pts) < 2:
        continue
    if wid == "577673790":
        roads_out["boundary"] = pts
    elif "highway" in tags and tags["highway"] != "construction":
        roads_out["roads"].append({
            "id": wid,
            "name": tags.get("name", ""),
            "type": tags["highway"],
            "bridge": tags.get("bridge") == "yes",
            "points": pts,
        })

with open(os.path.join(DATA_DIR, "roads_osm.json"), "w", encoding="utf-8") as f:
    json.dump(roads_out, f, ensure_ascii=False, indent=2)
print(f"Saved roads_osm.json ({len(roads_out['roads'])} roads, {len(roads_out['boundary'])} boundary pts)")
