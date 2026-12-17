export type ProjectPreviewKind = 'traceops99' | 'eigen' | 'aura-ai' | 'x86-to-arm';

export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  year: string;
  summary: string;
  previewKind: ProjectPreviewKind;
  videoUrl?: string;
  githubUrl: string;
  whyBuilt: string;
  whatItDoes: string;
  howBuilt: string;
  decisionsWorthNoting: string;
  dependencies: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'traceops99',
    slug: 'traceops99',
    name: 'TraceOps99',
    category: 'Observability / Systems',
    year: '2026',
    summary: 'Low-overhead distributed trace collector & p99 latency waterfall inspector.',
    previewKind: 'traceops99',
    githubUrl: 'https://github.com/raghavgupta000001/traceops99',
    whyBuilt:
      'Existing APM tools felt bloated for small multi-service side projects where I only needed fast p99 tail-latency visibility and span waterfalls.',
    whatItDoes:
      'Ingests OpenTelemetry-compatible spans over HTTP/gRPC, computes rolling p50/p95/p99 histograms, and surfaces slow critical-path waterfalls in real time.',
    howBuilt:
      'Streaming ring-buffer ingestion paired with a compact React waterfall canvas and keyboard-first trace filtering.',
    decisionsWorthNoting:
      'Chose bounded in-memory ring buffers with periodic snapshots over heavy time-series DB writes to keep collector overhead under 2% CPU.',
    dependencies: ['typescript', 'react', 'opentelemetry', 'websockets', 'tailwindcss'],
  },
  {
    id: 'eigen',
    slug: 'eigen',
    name: 'Eigen',
    category: 'Math / Compute Engine',
    year: '2026',
    summary: 'Interactive matrix decomposition & vector-space workbench in the browser.',
    previewKind: 'eigen',
    githubUrl: 'https://github.com/raghavgupta000001/eigen',
    whyBuilt:
      'Debugging PCA, SVD, and eigenvalue behavior in notebooks hides how transformations actually warp basis vectors step by step.',
    whatItDoes:
      'Computes eigenvalues, eigenvectors, and power-iteration convergence live while rendering interactive 2D/3D basis transformations.',
    howBuilt:
      'Typed dense-matrix kernels compiled for low-GC frame updates, coupled with an SVG/Canvas telemetry viewport.',
    decisionsWorthNoting:
      'Kept matrix storage flat in Float64Array buffers instead of nested JS arrays to eliminate allocation jitter during 60fps sweeps.',
    dependencies: ['typescript', 'react', 'float64array', 'framer-motion', 'vite'],
  },
  {
    id: 'aura-ai',
    slug: 'aura-ai',
    name: 'Aura AI',
    category: 'AI / Context Engine',
    year: '2025',
    summary: 'Local-first context router & multi-provider streaming assistant workspace.',
    previewKind: 'aura-ai',
    githubUrl: 'https://github.com/raghavgupta000001/aura-ai',
    whyBuilt:
      'Switching between docs, terminal errors, and chat tabs broke flow; I wanted a lightweight context-aware copilot anchored to workspace files.',
    whatItDoes:
      'Indexes project snippets into compact semantic chunks, attaches active context tokens automatically, and streams responses with diff previews.',
    howBuilt:
      'Modular prompt-pipeline orchestrator with SSE token streaming, keyboard command palette, and local session persistence.',
    decisionsWorthNoting:
      'Used deterministic token-budget trimming before embedding retrieval so long sessions never silently drop the system constraints.',
    dependencies: ['react', 'typescript', 'sse-streams', 'tailwindcss', 'lucide-react'],
  },
  {
    id: 'x86-to-arm',
    slug: 'x86-to-arm',
    name: 'x86-to-ARM Converter',
    category: 'Compilers / ISA',
    year: '2025',
    summary: 'Static assembly translator & register-mapping visualizer from x86-64 to AArch64.',
    previewKind: 'x86-to-arm',
    githubUrl: 'https://github.com/raghavgupta000001/x86-to-arm',
    whyBuilt:
      'Learning ARM64 calling conventions after x86-64 meant constantly checking flag side effects and stack-frame prologues by hand.',
    whatItDoes:
      'Parses common x86-64 instruction blocks, maps caller/callee-saved registers to AArch64 equivalents, and annotates condition-flag differences.',
    howBuilt:
      'Custom lexer + recursive-descent instruction parser outputting annotated side-by-side ARM64 assembly with live register state diffs.',
    decisionsWorthNoting:
      'Modeled explicit condition-flag lifetimes (`NZCV` vs `RFLAGS`) as a separate pass so implicit x86 flag clobbers do not produce silent bugs.',
    dependencies: ['typescript', 'custom-parser', 'aarch64-isa', 'react', 'tailwindcss'],
  },
];

