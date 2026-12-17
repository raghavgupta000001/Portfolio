export interface PortfolioProfile {
  name: string;
  handle: string;
  domain: string;
  location: string;
  timezone: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  cvUrl: string;
  headline: string;
  bio: string[];
  coreStack: string[];
}

export const PROFILE: PortfolioProfile = {
  name: 'Raghav Gupta',
  handle: 'raghavgupta000001',
  domain: 'raghavgupta.tech',
  location: 'Kota, India',
  timezone: 'Asia/Kolkata',
  email: 'hello@raghavgupta.tech',
  githubUrl: 'https://github.com/raghavgupta000001',
  linkedinUrl: 'https://www.linkedin.com/in/raghavgupta000001',
  cvUrl: '/resume.pdf',
  headline: 'Developer building systems tools, sharp web interfaces, and AI workflows.',
  bio: [
    'I am Raghav Gupta, a software developer from Kota, India who enjoys working close to the metal and close to the pixels — from assembly translators and trace collectors to tactile, responsive web UIs.',
    'My favorite projects live at the intersection of developer ergonomics, clear visual telemetry, and zero-bloat architecture.',
  ],
  coreStack: [
    'TypeScript',
    'React',
    'Tailwind CSS',
    'Framer Motion',
    'Node.js',
    'Cloudflare Pages',
    'Systems / ISA',
    'AI Tooling',
  ],
};

export interface AiPromptPreset {
  label: string;
  query: string;
}

export const AI_PRESETS: AiPromptPreset[] = [
  { label: 'Main stack?', query: 'What is Raghav’s main tech stack?' },
  { label: 'About TraceOps99', query: 'Tell me about TraceOps99.' },
  { label: 'Compiler work', query: 'How does the x86-to-ARM converter work?' },
  { label: 'Availability', query: 'Is Raghav open to internships or roles?' },
];
