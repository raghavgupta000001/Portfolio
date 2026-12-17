export type SectionId = 'projects' | 'experience' | 'about' | 'contact';

export type ViewMode = '3d' | 'flat';

export interface NavSection {
  id: SectionId;
  index: string;
  label: string;
  windowTitle: string;
  tagline: string;
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'projects',
    index: '01',
    label: 'Projects',
    windowTitle: 'desk://projects.wm',
    tagline: 'Selected systems, full-stack builds, and shipped experiments.',
  },
  {
    id: 'experience',
    index: '02',
    label: 'Experience',
    windowTitle: 'desk://experience.log',
    tagline: 'Engineering timeline, roles, and technical milestones.',
  },
  {
    id: 'about',
    index: '03',
    label: 'About',
    windowTitle: 'desk://about.crt',
    tagline: 'Raghav Gupta — developer based in Kota, India.',
  },
  {
    id: 'contact',
    index: '04',
    label: 'Contact',
    windowTitle: 'desk://contact.sys',
    tagline: 'raghavgupta.tech · github.com/raghavgupta000001',
  },
];

