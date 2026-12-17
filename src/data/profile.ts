export const PROFILE = {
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

export function generateLocalAiReply(input: string): string {
  const q = input.toLowerCase();

  if (q.includes('traceops') || q.includes('observability')) {
    return 'TraceOps99 is Raghav’s low-overhead trace collector. It uses bounded in-memory ring buffers to compute rolling p50/p95/p99 histograms and render live critical-path span waterfalls without heavy DB writes.';
  }
  if (q.includes('eigen') || q.includes('matrix')) {
    return 'Eigen is an interactive linear-algebra workbench built with flat Float64Array buffers so 2D/3D basis transformations and power-iteration sweeps stay smooth at 60fps.';
  }
  if (q.includes('aura')) {
    return 'Aura AI is a local-first context router that indexes workspace snippets into compact semantic chunks and streams responses over SSE with deterministic token-budget trimming.';
  }
  if (q.includes('x86') || q.includes('arm') || q.includes('compiler')) {
    return 'The x86-to-ARM Converter parses x86-64 instruction blocks, maps registers to AArch64 equivalents, and runs a separate condition-flag lifetime pass (RFLAGS → NZCV) to avoid silent flag clobbers.';
  }
  if (q.includes('stack') || q.includes('tech') || q.includes('build')) {
    return 'Raghav builds primarily with TypeScript, React, Tailwind CSS, Framer Motion, Node.js, and Cloudflare Pages/Workers—alongside systems tooling in C/assembly concepts.';
  }
  if (q.includes('hire') || q.includes('role') || q.includes('intern') || q.includes('open') || q.includes('contact')) {
    return 'Yes! Raghav is open to engineering internships, full-stack/systems roles, and interesting collaborations. Reach out via hello@raghavgupta.tech or check the Contact tab for GitHub, LinkedIn, and CV.';
  }
  if (q.includes('kota') || q.includes('where') || q.includes('location')) {
    return 'Raghav is based in Kota, India (IST / UTC+05:30) and builds across remote and distributed engineering teams.';
  }

  return 'Raghav focuses on systems-minded web apps and developer tools like TraceOps99, Eigen, Aura AI, and the x86-to-ARM Converter. Try asking about a specific project, his stack, or availability!';
}

