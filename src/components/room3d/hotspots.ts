import type { SectionId } from '../../types/portfolio';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
  up?: [number, number, number];
  fov?: number;
}

export const PHONE_POS: [number, number, number] = [2.25, 1.615, 0.35];
export const PHONE_ROT_Y = 0.98;
export const PHONE_SCREEN_UP: [number, number, number] = [
  -Math.sin(PHONE_ROT_Y),
  0,
  -Math.cos(PHONE_ROT_Y),
];

export const INTRO_ROBOT_CAMERA: CameraPose = {
  position: [0.195, 2.91, -0.05],
  target: [0.195, 2.91, -1.156],
  up: [0, 1, 0],
  fov: 38,
};

export interface RoomHotspot {
  section: SectionId;
  index: string;
  label: string;
  markerPos: [number, number, number];
  camera: CameraPose;
}

// Exact reference-scale world coordinates (floor y = 0, back wall z = -4.45, left wall x = -6.5)
export const PEGBOARD_POS: [number, number, number] = [4.85, 4.0, -4.37];

export const DEFAULT_ROOM_CAMERA: CameraPose = {
  position: [8.85, 6.35, 9.4],
  target: [1.85, 2.35, -1.35],
  up: [0, 1, 0],
  fov: 32,
};

export function getPegboardBadgeLocalX(index: number, total: number): number {
  if (total <= 1) return 0;
  const span = Math.min(3.15, (total - 1) * 0.94);
  const step = span / (total - 1);
  return -span / 2 + index * step;
}

export function getExperienceBadgeCamera(index: number, total: number): CameraPose {
  const localX = getPegboardBadgeLocalX(index, total);
  const worldX = PEGBOARD_POS[0] + localX;
  const badgeY = PEGBOARD_POS[1] - 0.25;
  return {
    position: [worldX, badgeY - 0.02, -1.55],
    target: [worldX, badgeY - 0.06, PEGBOARD_POS[2] + 0.1],
    up: [0, 1, 0],
    fov: 32,
  };
}

export const ROOM_HOTSPOTS: RoomHotspot[] = [
  {
    section: 'projects',
    index: '01',
    label: 'Projects · Monitor',
    markerPos: [0.195, 3.55, 0.6],
    camera: {
      position: [0.195, 2.42, -0.92],
      target: [0.195, 2.42, 0.554],
      up: [0, 1, 0],
      fov: 54,
    },
  },
  {
    section: 'experience',
    index: '02',
    label: 'Experience · Pegboard',
    markerPos: [4.85, 5.75, -4.3],
    camera: getExperienceBadgeCamera(0, 4),
  },
  {
    section: 'about',
    index: '03',
    label: 'About · Binary Robot',
    markerPos: [0.195, 3.92, -1.55],
    camera: {
      position: [0.195, 2.91, 0.16],
      target: [0.195, 2.91, -1.156],
      up: [0, 1, 0],
      fov: 38,
    },
  },
  {
    section: 'contact',
    index: '04',
    label: 'Contact · Phone',
    markerPos: [2.25, 2.15, 0.35],
    camera: {
      position: [2.25, 3.25, 0.35],
      target: [2.25, 1.64, 0.35],
      up: PHONE_SCREEN_UP,
      fov: 36,
    },
  },
];
