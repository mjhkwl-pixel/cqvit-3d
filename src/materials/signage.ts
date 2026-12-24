import * as THREE from 'three';

/**
 * High-DPI canvas signage matched directly to verified campus photos (nseac.jpg & yizhiyouwo.jpg):
 *  - Main Gate dark granite monument wall with 12 gold Socialist Core Values characters
 *  - Bold red 3D rooftop sign "重庆旅游职业学院"
 *  - Red rooftop sign "图书馆"
 *  - Vertical gable sign "教学楼C"
 *  - Circular official emblem decal for North Plaza
 */

export function createGateMonumentTexture(aniso: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // Mottled dark grey granite stone slabs matching nseac.jpg
  ctx.fillStyle = '#484c54';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6000; i++) {
    const v = 52 + ((i * 73) % 48);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.38)`;
    ctx.fillRect((i * 197) % W, (i * 89) % H, 3, 2);
  }
  ctx.strokeStyle = 'rgba(20,22,26,0.55)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Gold 3D-shaded 24 Socialist Core Values characters (exact 3 rows x 4 groups from nseac.jpg)
  const rows = [
    '富强   民主   文明   和谐',
    '自由   平等   公正   法治',
    '爱国   敬业   诚信   友善',
  ];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 44px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  rows.forEach((line, idx) => {
    const y = 44 + idx * 72;
    ctx.fillStyle = 'rgba(25, 16, 4, 0.72)';
    ctx.fillText(line, W / 2 + 2.5, y + 3);
    const grad = ctx.createLinearGradient(0, y - 22, 0, y + 22);
    grad.addColorStop(0, '#ffe37a');
    grad.addColorStop(0.55, '#d49d27');
    grad.addColorStop(1, '#9c6a12');
    ctx.fillStyle = grad;
    ctx.fillText(line, W / 2, y);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

export function createFloatingTextSign(
  text: string,
  color: string,
  bgColor: string | null,
  fontPx: number,
  worldW: number,
  worldH: number,
  aniso: number,
  vertical = false
): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = vertical ? 256 : 1024;
  c.height = vertical ? 768 : 256;
  const ctx = c.getContext('2d')!;
  if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${fontPx}px "Noto Sans SC", "STKaiti", "KaiTi", "Microsoft YaHei", serif`;

  if (vertical) {
    const chars = Array.from(text);
    const step = c.height / (chars.length + 1);
    chars.forEach((ch, idx) => {
      const y = step * (idx + 1);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillText(ch, c.width / 2 + 2, y + 3);
      ctx.fillStyle = color;
      ctx.fillText(ch, c.width / 2, y);
    });
  } else {
    ctx.fillStyle = 'rgba(50,8,8,0.45)';
    ctx.fillText(text, c.width / 2 + 4, c.height / 2 + 5);
    ctx.fillStyle = color;
    ctx.fillText(text, c.width / 2, c.height / 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: bgColor === null,
    alphaTest: bgColor === null ? 0.25 : 0,
    roughness: 0.35,
    metalness: 0.25,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldH), mat);
  return mesh;
}

export function createRedBanner(text: string, worldW: number, worldH: number, aniso: number): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#a81f24';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#f8e6be';
  ctx.font = '700 44px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(text);
  const step = c.height / (chars.length + 1);
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, c.width / 2, step * (idx + 1));
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(worldW, worldH),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.02, side: THREE.DoubleSide })
  );
}

/** Wide horizontal banner matching real track retaining wall photo (wldsb_2023_field.jpg). */
export function createWideBanner(
  text: string,
  bgColor: string,
  textColor: string,
  worldW: number,
  worldH: number,
  aniso: number
): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, c.width, c.height);
  // Subtle border frame
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.fillStyle = textColor;
  ctx.font = '700 72px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(worldW, worldH),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.68, metalness: 0.04, side: THREE.DoubleSide })
  );
}

/** Carved official motto granite stone plaque ("修己明志 精艺济用"). */
export function createMottoStoneFace(aniso: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6500; i++) {
    const v = 115 + ((i * 59) % 68);
    ctx.fillStyle = `rgba(${v},${v - 2},${v - 4},0.35)`;
    ctx.fillRect((i * 193) % W, (i * 97) % H, 4, 3);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 108px "STKaiti", "KaiTi", "Noto Serif SC", serif';
  ctx.fillStyle = 'rgba(40,8,8,0.55)';
  ctx.fillText('修己明志  精艺济用', W / 2 + 4, H / 2 + 5);
  ctx.fillStyle = '#9e1c20';
  ctx.fillText('修己明志  精艺济用', W / 2, H / 2);
  ctx.font = '600 30px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#2d333b';
  ctx.fillText('重庆旅游职业学院 · 校训', W / 2, H - 54);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

/** Campus bulletin / propaganda display board texture (verified school info only). */
export function createBulletinBoardTex(aniso: number): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f2f0ea';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#9a1f24';
  ctx.fillRect(0, 0, W, 48);
  ctx.fillStyle = '#fcecd0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 24px "Noto Sans SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('重庆旅游职业学院 · 校园公告栏', W / 2, 24);
  // Three neat info panels (no fabricated news/dates)
  const cards = [
    { x: 18, w: 148, title: '校 训', body: ['修己明志', '精艺济用', ''] },
    { x: 182, w: 148, title: '五有标准', body: ['有健康身心', '有文化底蕴', '有精湛技艺'] },
    { x: 346, w: 148, title: '校区导览', body: ['博雅广场', '博约广场', '学府一路1号'] },
  ];
  cards.forEach((cd) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cd.x, 66, cd.w, 170);
    ctx.strokeStyle = '#c8c4ba';
    ctx.lineWidth = 2;
    ctx.strokeRect(cd.x, 66, cd.w, 170);
    ctx.fillStyle = '#1f3a60';
    ctx.font = '700 18px "Noto Sans SC", sans-serif';
    ctx.fillText(cd.title, cd.x + cd.w / 2, 92);
    ctx.fillStyle = '#b42a2d';
    ctx.fillRect(cd.x + 24, 108, cd.w - 48, 3);
    ctx.fillStyle = '#333b42';
    ctx.font = '500 16px "Noto Sans SC", sans-serif';
    cd.body.forEach((line, idx) => {
      ctx.fillText(line, cd.x + cd.w / 2, 138 + idx * 30);
    });
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

/** Sleek slate-and-gold campus directional wayfinding sign panel (verified map locations only). */
export function createWayfindingSignTex(entries: string[], aniso: number): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#24303c';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#9e1f24';
  ctx.fillRect(0, 0, 16, H);
  ctx.strokeStyle = 'rgba(218,186,118,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const rowH = (H - 32) / Math.max(1, entries.length);
  entries.forEach((line, idx) => {
    const cy = 16 + (idx + 0.5) * rowH;
    ctx.fillStyle = '#f2f4f7';
    ctx.font = '600 32px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(line, 44, cy);
    if (idx < entries.length - 1) {
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(36, 16 + (idx + 1) * rowH);
      ctx.lineTo(W - 36, 16 + (idx + 1) * rowH);
      ctx.stroke();
    }
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

/** Circular crimson-red school emblem disc mounted left of roof title on 酒店实训大楼. */
export function createRedEmblemDisc(radius: number, aniso: number): THREE.Mesh {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, S, S);

  // White outer ring
  ctx.fillStyle = '#f8f8f6';
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 122, 0, Math.PI * 2);
  ctx.fill();

  // Crimson inner circle
  ctx.fillStyle = '#c41e2a';
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 108, 0, Math.PI * 2);
  ctx.fill();

  // Inner thin white ring + stylized crest monogram "旅"
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 96, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 84px "STKaiti", "KaiTi", "Noto Sans SC", serif';
  ctx.fillText('重旅', S / 2, S / 2 + 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.35,
    roughness: 0.32,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(new THREE.CircleGeometry(radius, 32), mat);
}

/** High-DPI transparent bilingual crimson roof lettering mounted on 酒店实训大楼 steel truss. */
export function createHotelRoofSign(worldW: number, worldH: number, aniso: number): THREE.Mesh {
  const W = 1536;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Bold calligraphic Chinese title (重庆旅游职业学院)
  ctx.font = '900 132px "STKaiti", "KaiTi", "Noto Sans SC", "Microsoft YaHei", serif';
  ctx.fillStyle = 'rgba(65, 8, 12, 0.38)';
  ctx.fillText('重庆旅游职业学院', W / 2 + 4, 102 + 5);
  ctx.fillStyle = '#c91f2a';
  ctx.fillText('重庆旅游职业学院', W / 2, 102);

  // Subtitle English line directly beneath
  ctx.font = '700 42px "Arial", "Helvetica Neue", sans-serif';
  ctx.fillStyle = 'rgba(65, 8, 12, 0.32)';
  ctx.fillText('CHONGQING VOCATIONAL INSTITUTE OF TOURISM', W / 2 + 2, 206 + 2);
  ctx.fillStyle = '#bf202b';
  ctx.fillText('CHONGQING VOCATIONAL INSTITUTE OF TOURISM', W / 2, 206);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.25,
    roughness: 0.3,
    metalness: 0.2,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldH), mat);
}
