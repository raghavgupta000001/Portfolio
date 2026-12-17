import type { SectionId } from '../../types/portfolio';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface RoomHotspot {
  section: SectionId;
  index: string;
  label: string;
  markerPos: [number, number, number];
  camera: CameraPose;
}

export const PEGBOARD_POS: [number, number, number] = [1.35, 1.02, -1.52];

export const DEFAULT_ROOM_CAMERA: CameraPose = {
  position: [1.32, 1.88, 3.55],
  target: [-0.22, 0.4, -0.35],
};

export function getPegboardBadgeLocalX(index: number, total: number): number {
  if (total <= 1) return 0;
  const span = Math.min(1.06, (total - 1) * 0.3);
  const step = span / (total - 1);
  return -span / 2 + index * step;
}

export function getExperienceBadgeCamera(index: number, total: number): CameraPose {
  const localX = getPegboardBadgeLocalX(index, total);
  const worldX = PEGBOARD_POS[0] + localX;
  const badgeY = PEGBOARD_POS[1] - 0.08;
  return {
    position: [worldX, badgeY + 0.02, -0.82],
    target: [worldX, badgeY, PEGBOARD_POS[2] + 0.04],
  };
}

export const ROOM_HOTSPOTS: RoomHotspot[] = [
  {
    section: 'projects',
    index: '01',
    label: 'Projects · Monitor',
    markerPos: [-1.06, 0.68, 0.24],
    camera: {
      position: [-0.65, 0.38, -0.68],
      target: [-0.65, 0.34, 0.24],
    },
  },
  {
    section: 'experience',
    index: '02',
    label: 'Experience · Pegboard',
    markerPos: [1.35, 1.44, -1.44],
    camera: getExperienceBadgeCamera(0, 4),
  },
  {
    section: 'about',
    index: '03',
    label: 'About · Binary Robot',
    markerPos: [-0.65, 1.04, -0.34],
    camera: {
      position: [-0.65, 0.72, 0.66],
      target: [-0.65, 0.68, -0.21],
    },
  },
  {
    section: 'contact',
    index: '04',
    label: 'Contact · Phone',
    markerPos: [-0.02, 0.22, 0.48],
    camera: {
      position: [-0.02, 0.76, 0.62],
      target: [-0.02, 0.06, 0.48],
    },
  },
];
