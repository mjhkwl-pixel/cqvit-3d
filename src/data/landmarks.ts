export interface LandmarkPreset {
  id: string;
  key: string;
  name: string;
  mode: 'walk' | 'drone';
  pos: [number, number, number]; // x, heightOffsetAboveTerrain, z
  target: [number, number, number]; // lookAt point (x, offsetAboveTerrain, z)
}

export const LANDMARKS: LandmarkPreset[] = [
  {
    id: 'gate',
    key: '1',
    name: '南门',
    mode: 'walk',
    pos: [24, 1.75, 360],
    target: [24, 8.0, 290],
  },
  {
    id: 'library',
    key: '2',
    name: '图书馆',
    mode: 'walk',
    pos: [24.5, 1.75, 224],
    target: [24.5, 11.0, 152],
  },
  {
    id: 'teaching',
    key: '3',
    name: '教学楼',
    mode: 'drone',
    pos: [-58, 10.5, 272],
    target: [-16, 9.0, 270],
  },
  {
    id: 'canteen',
    key: '4',
    name: '烹饪实训楼',
    mode: 'walk',
    pos: [148, 1.75, -34],
    target: [172, 10.0, -76],
  },
  {
    id: 'stadium',
    key: '5',
    name: '操场',
    mode: 'drone',
    pos: [108, 62, -108],
    target: [184, 4, -188],
  },
  {
    id: 'canyon',
    key: '6',
    name: '观峡',
    mode: 'drone',
    pos: [-225, 62, 195],
    target: [-350, -25, 110],
  },
];

export const INITIAL_SPAWN = LANDMARKS[0];
