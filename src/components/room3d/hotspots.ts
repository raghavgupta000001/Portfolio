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

export const DEFAULT_ROOM_CAMERA: CameraPose = {
  position: [0.68, 1.55, 2.75],
  target: [-0.08, 0.45, -0.45],
};

export const ROOM_HOTSPOTS: RoomHotspot[] = [
  {
    section: 'projects',
    index: '01',
    label: 'Projects · Monitor',
    markerPos: [-0.72, 0.92, 0.08],
    camera: {
      position: [-0.72, 0.46, -0.68],
      target: [-0.72, 0.44, 0.14],
    },
  },
  {
    section: 'experience',
    index: '02',
    label: 'Experience · Pegboard',
    markerPos: [1.35, 1.62, -1.42],
    camera: {
      position: [1.35, 1.05, 0.15],
      target: [1.35, 1.02, -1.52],
    },
  },
  {
    section: 'about',
    index: '03',
    label: 'About · CRT Robot',
    markerPos: [-0.62, 1.05, -0.34],
    camera: {
      position: [-0.62, 0.72, 0.62],
      target: [-0.62, 0.68, -0.34],
    },
  },
  {
    section: 'contact',
    index: '04',
    label: 'Contact · Phone',
    markerPos: [-0.02, 0.28, 0.48],
    camera: {
      position: [-0.02, 0.76, 0.62],
      target: [-0.02, 0.06, 0.48],
    },
  },
];
