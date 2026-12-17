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
  position: [2.25, 1.52, 2.75],
  target: [0, 0.34, -0.05],
};

export const ROOM_HOTSPOTS: RoomHotspot[] = [
  {
    section: 'projects',
    index: '01',
    label: 'Projects · Monitor',
    markerPos: [0, 1.08, -0.34],
    camera: {
      position: [0.05, 0.64, 0.72],
      target: [0, 0.54, -0.36],
    },
  },
  {
    section: 'experience',
    index: '02',
    label: 'Experience · Notebook',
    markerPos: [-0.88, 0.28, 0.28],
    camera: {
      position: [-0.72, 0.84, 1.08],
      target: [-0.88, 0.06, 0.28],
    },
  },
  {
    section: 'about',
    index: '03',
    label: 'About · Desk Lamp & Buddy',
    markerPos: [1.04, 0.78, -0.18],
    camera: {
      position: [0.92, 0.64, 0.96],
      target: [1.02, 0.32, -0.18],
    },
  },
  {
    section: 'contact',
    index: '04',
    label: 'Contact · Phone & Note',
    markerPos: [0.84, 0.34, 0.36],
    camera: {
      position: [0.96, 0.58, 1.12],
      target: [0.84, 0.14, 0.36],
    },
  },
];

