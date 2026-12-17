-- Seed data for local & remote Cloudflare D1 setup
-- Run locally: npx wrangler d1 execute portfolio-db --local --file=./seed.sql

INSERT OR REPLACE INTO projects (
  id, slug, title, tagline, why_built, what_it_does, how_built, decisions,
  dependencies_json, github_url, demo_video_url, sort_order, is_published
) VALUES
  (
    1,
    'traceops99',
    'TraceOps99',
    'Low-overhead distributed trace collector & p99 latency waterfall inspector.',
    'Existing APM tools felt bloated for small multi-service side projects where I only needed fast p99 tail-latency visibility and span waterfalls.',
    'Ingests OpenTelemetry-compatible spans over HTTP/gRPC, computes rolling p50/p95/p99 histograms, and surfaces slow critical-path waterfalls in real time.',
    'Streaming ring-buffer ingestion paired with a compact React waterfall canvas and keyboard-first trace filtering.',
    'Chose bounded in-memory ring buffers with periodic snapshots over heavy time-series DB writes to keep collector overhead under 2% CPU.',
    '["typescript","react","opentelemetry","websockets","tailwindcss"]',
    'https://github.com/raghavgupta000001/traceops99',
    NULL,
    1,
    1
  ),
  (
    2,
    'eigen',
    'Eigen',
    'Interactive matrix decomposition & vector-space workbench in the browser.',
    'Debugging PCA, SVD, and eigenvalue behavior in notebooks hides how transformations actually warp basis vectors step by step.',
    'Computes eigenvalues, eigenvectors, and power-iteration convergence live while rendering interactive 2D/3D basis transformations.',
    'Typed dense-matrix kernels compiled for low-GC frame updates, coupled with an SVG/Canvas telemetry viewport.',
    'Kept matrix storage flat in Float64Array buffers instead of nested JS arrays to eliminate allocation jitter during 60fps sweeps.',
    '["typescript","react","float64array","framer-motion","vite"]',
    'https://github.com/raghavgupta000001/eigen',
    NULL,
    2,
    1
  ),
  (
    3,
    'aura-ai',
    'Aura AI',
    'Local-first context router & multi-provider streaming assistant workspace.',
    'Switching between docs, terminal errors, and chat tabs broke flow; I wanted a lightweight context-aware copilot anchored to workspace files.',
    'Indexes project snippets into compact semantic chunks, attaches active context tokens automatically, and streams responses with diff previews.',
    'Modular prompt-pipeline orchestrator with SSE token streaming, keyboard command palette, and local session persistence.',
    'Used deterministic token-budget trimming before embedding retrieval so long sessions never silently drop the system constraints.',
    '["react","typescript","sse-streams","tailwindcss","lucide-react"]',
    'https://github.com/raghavgupta000001/aura-ai',
    NULL,
    3,
    1
  ),
  (
    4,
    'x86-to-arm',
    'x86-to-ARM Converter',
    'Static assembly translator & register-mapping visualizer from x86-64 to AArch64.',
    'Learning ARM64 calling conventions after x86-64 meant constantly checking flag side effects and stack-frame prologues by hand.',
    'Parses common x86-64 instruction blocks, maps caller/callee-saved registers to AArch64 equivalents, and annotates condition-flag differences.',
    'Custom lexer + recursive-descent instruction parser outputting annotated side-by-side ARM64 assembly with live register state diffs.',
    'Modeled explicit condition-flag lifetimes (NZCV vs RFLAGS) as a separate pass so implicit x86 flag clobbers do not produce silent bugs.',
    '["typescript","custom-parser","aarch64-isa","react","tailwindcss"]',
    'https://github.com/raghavgupta000001/x86-to-arm',
    NULL,
    4,
    1
  );

INSERT OR REPLACE INTO experience (
  id, role, organization, category, start_date, end_date, highlights_json, sort_order
) VALUES
  (
    1,
    'Full-Stack & Systems Developer',
    'Independent / Contract',
    'work',
    '2025',
    'Present',
    '["Shipped TypeScript + React interfaces backed by Cloudflare Workers/Pages static pipelines.","Built custom telemetry and tracing dashboards focused on sub-50ms interaction feedback.","Designed lightweight local-first tooling and CLI-inspired browser workspaces."]',
    1
  ),
  (
    2,
    'Software Engineering Intern',
    'Product Engineering Team',
    'work',
    'Summer 2025',
    'Summer 2025',
    '["Refactored data-heavy dashboard views to cut unnecessary re-renders and bundle overhead.","Implemented strict TypeScript API contracts and responsive mobile layouts."]',
    2
  ),
  (
    3,
    'Technical Lead & Systems Mentor',
    'Developer Community · Campus Guild',
    'responsibility',
    '2024',
    '2026',
    '["Led hands-on workshops on Linux internals, Git workflows, and modern web architecture.","Reviewed student pull requests and maintained shared starter templates."]',
    3
  ),
  (
    4,
    'Core Organizer · Hack & Build Nights',
    'Student Engineering Collective',
    'responsibility',
    '2024',
    '2025',
    '["Managed judging criteria, demo infrastructure, and rapid-prototyping tracks.","Helped 40+ participants ship live deployed demos within 24-hour sprints."]',
    4
  );

INSERT OR REPLACE INTO profile (key, value) VALUES
  ('name', 'Raghav Gupta'),
  ('handle', 'raghavgupta000001'),
  ('domain', 'raghavgupta.tech'),
  ('location', 'Kota, India'),
  ('headline', 'Developer building systems tools, sharp web interfaces, and AI workflows.'),
  ('bio', 'I am Raghav Gupta, a software developer from Kota, India who enjoys working close to the metal and close to the pixels — from assembly translators and trace collectors to tactile, responsive web UIs.\nMy favorite projects live at the intersection of developer ergonomics, clear visual telemetry, and zero-bloat architecture.'),
  ('email', 'hello@raghavgupta.tech'),
  ('github_url', 'https://github.com/raghavgupta000001'),
  ('linkedin_url', 'https://www.linkedin.com/in/raghavgupta000001'),
  ('resume_url', '/resume.pdf'),
  ('core_stack_json', '["TypeScript","React","Tailwind CSS","Framer Motion","Node.js","Cloudflare Pages","Systems / ISA","AI Tooling"]'),
  ('ai_context', 'Raghav Gupta is a developer based in Kota, India (IST). He is open to software engineering internships, systems/full-stack roles, and technical collaborations. Keep answers concise, technical, friendly, and grounded only in the provided portfolio context.');

