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
  position: [1.32, 1.78, 3.55],
  target: [-0.22, 0.36, -0.35],
};

export const ROOM_HOTSPOTS: RoomHotspot[] = [
  {
    section: 'projects',
    index: '01',
    label: 'Projects · Monitor',
    markerPos: [-0.96, 0.86, 0.16],
    camera: {
      position: [-0.68, 0.5, -0.7],
      target: [-0.96, 0.44, 0.16],
    },
  },
  {
    section: 'experience',
    index: '02',
    label: 'Experience · Pegboard',
    markerPos: [1.35, 1.44, -1.44],
    camera: {
      position: [1.35, 1.02, -0.18],
      target: [1.35, 1.0, -1.52],
    },
  },
  {
    section: 'about',
    index: '03',
    label: 'About · Binary Robot',
    markerPos: [-0.34, 0.96, -0.26],
    camera: {
      position: [-0.2, 0.66, 0.68],
      target: [-0.34, 0.6, -0.26],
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
