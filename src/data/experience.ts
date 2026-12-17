export interface ExperienceEntry {
  id: string;
  role: string;
  org: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  tags: string[];
}

export const WORK_EXPERIENCE: ExperienceEntry[] = [
  {
    id: 'work-fullstack-systems',
    role: 'Full-Stack & Systems Developer',
    org: 'Independent / Contract',
    period: '2025 — Present',
    location: 'Kota, IN · Remote',
    summary:
      'Designing fast, observable web applications, developer tools, and edge-deployed APIs.',
    highlights: [
      'Shipped TypeScript + React interfaces backed by Cloudflare Workers/Pages static pipelines.',
      'Built custom telemetry and tracing dashboards focused on sub-50ms interaction feedback.',
      'Designed lightweight local-first tooling and CLI-inspired browser workspaces.',
    ],
    tags: ['TypeScript', 'React', 'Cloudflare', 'Node.js'],
  },
  {
    id: 'work-swe-intern',
    role: 'Software Engineering Intern',
    org: 'Product Engineering Team',
    period: 'Summer 2025',
    location: 'Remote',
    summary:
      'Contributed to core frontend performance, API integration, and automated build verification.',
    highlights: [
      'Refactored data-heavy dashboard views to cut unnecessary re-renders and bundle overhead.',
      'Implemented strict TypeScript API contracts and responsive mobile layouts.',
    ],
    tags: ['React', 'Tailwind CSS', 'REST APIs', 'Git'],
  },
];

export const RESPONSIBILITY_EXPERIENCE: ExperienceEntry[] = [
  {
    id: 'por-tech-lead',
    role: 'Technical Lead & Systems Mentor',
    org: 'Developer Community · Campus Guild',
    period: '2024 — 2026',
    location: 'Kota, IN',
    summary:
      'Led peer workshops on Linux internals, Git workflows, and modern web architecture.',
    highlights: [
      'Organized hands-on build sprints covering React, TypeScript, and systems fundamentals.',
      'Reviewed student pull requests and maintained shared starter templates.',
    ],
    tags: ['Workshops', 'Code Review', 'Linux', 'Mentorship'],
  },
  {
    id: 'por-hackathon',
    role: 'Core Organizer · Hack & Build Nights',
    org: 'Student Engineering Collective',
    period: '2024 — 2025',
    location: 'Kota, IN',
    summary:
      'Coordinated weekend shipping jams and project demo showcases for student builders.',
    highlights: [
      'Managed judging criteria, demo infrastructure, and rapid-prototyping tracks.',
      'Helped 40+ participants ship live deployed demos within 24-hour sprints.',
    ],
    tags: ['Events', 'Community', 'Rapid Prototyping'],
  },
];

