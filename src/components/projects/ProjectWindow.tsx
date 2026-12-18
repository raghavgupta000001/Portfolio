import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Maximize2, Minimize2, Minus, X } from 'lucide-react';
import type { ProjectItem } from '../../data/projects';
import { ProjectPreview } from './ProjectPreview';

interface ProjectWindowProps {
  project: ProjectItem;
  onMinimize: () => void;
  onClose: () => void;
}

export function ProjectWindow({ project, onMinimize, onClose }: ProjectWindowProps) {
  const [maximizedPane, setMaximizedPane] = useState<'app' | 'term' | null>(null);

  const readmeBlocks = [
    { heading: 'Why I built it', body: project.whyBuilt },
    { heading: 'What it does', body: project.whatItDoes },
    { heading: "How it's built", body: project.howBuilt },
    { heading: 'Decisions worth noting', body: project.decisionsWorthNoting },
  ].filter((block) => block.body.trim().length > 0);

  const toggleMaximize = (pane: 'app' | 'term') => {
    setMaximizedPane((prev) => (prev === pane ? null : pane));
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.975 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`grid min-h-[440px] gap-2.5 sm:min-h-[470px] ${
        maximizedPane
          ? 'grid-cols-1'
          : 'grid-cols-1 lg:grid-cols-[1.35fr_1fr]'
      }`}
    >
      {/* Left Pane: Highlighted Project Showcase (.win.app) */}
      {maximizedPane !== 'term' && (
        <article className="os-window-active flex flex-col overflow-hidden rounded-[8px]">
          <div className="flex h-8 shrink-0 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3">
            <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-dusk-inkText">
              <span className="h-2 w-2 shrink-0 rounded-full bg-dusk-pink" />
              <span className="truncate font-semibold">{project.name}</span>
              <span className="hidden text-dusk-dim sm:inline">· {project.category}</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onMinimize}
                aria-label={`Minimize ${project.name}`}
                title="Minimize"
                className="flex h-6 w-6 items-center justify-center rounded text-dusk-muted transition hover:bg-white/10 hover:text-dusk-text"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => toggleMaximize('app')}
                aria-label={maximizedPane === 'app' ? 'Restore split view' : 'Expand preview'}
                title={maximizedPane === 'app' ? 'Restore split' : 'Expand'}
                className="flex h-6 w-6 items-center justify-center rounded text-dusk-muted transition hover:bg-white/10 hover:text-dusk-text"
              >
                {maximizedPane === 'app' ? (
                  <Minimize2 className="h-3 w-3" />
                ) : (
                  <Maximize2 className="h-3 w-3" />
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${project.name}`}
                title="Back to projects grid"
                className="flex h-6 w-6 items-center justify-center rounded text-dusk-muted transition hover:bg-dusk-pink hover:text-dusk-pinkInk"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 bg-[#0c0c14] p-4 sm:p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-sans text-2xl font-bold tracking-[-0.03em] text-dusk-text sm:text-[28px]">
                  {project.name}
                </h2>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-amber">
                  {project.year}
                </span>
              </div>
              <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-dusk-muted sm:text-sm">
                {project.summary}
              </p>
            </div>

            <div className="min-h-[210px] flex-1">
              <ProjectPreview project={project} videoUrl={project.videoUrl} expanded />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 font-mono text-[11px] text-dusk-dim">
              <span>{project.category}</span>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-dusk-pink transition hover:underline"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>All projects</span>
              </button>
            </div>
          </div>
        </article>
      )}

      {/* Right Pane: Readable Terminal glow README.md (.win.term) */}
      {maximizedPane !== 'app' && (
        <aside className="os-window flex flex-col overflow-hidden rounded-[8px]">
          <div className="flex h-8 shrink-0 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3">
            <span className="truncate font-mono text-[11px] text-dusk-muted">
              terminal · <span className="text-dusk-inkText">~/projects/{project.slug}</span>
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onMinimize}
                aria-label="Minimize terminal"
                title="Minimize"
                className="flex h-6 w-6 items-center justify-center rounded text-dusk-muted transition hover:bg-white/10 hover:text-dusk-text"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => toggleMaximize('term')}
                aria-label={maximizedPane === 'term' ? 'Restore split view' : 'Expand README'}
                title={maximizedPane === 'term' ? 'Restore split' : 'Expand'}
                className="flex h-6 w-6 items-center justify-center rounded text-dusk-muted transition hover:bg-white/10 hover:text-dusk-text"
              >
                {maximizedPane === 'term' ? (
                  <Minimize2 className="h-3 w-3" />
                ) : (
                  <Maximize2 className="h-3 w-3" />
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close README"
                title="Back to projects grid"
                className="flex h-6 w-6 items-center justify-center rounded text-dusk-muted transition hover:bg-dusk-pink hover:text-dusk-pinkInk"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex max-h-[440px] flex-1 flex-col gap-4 overflow-y-auto bg-[#0d0d15] p-4 sm:p-5">
            <div className="font-mono text-xs text-dusk-teal">
              <span className="text-dusk-pink">~/projects/{project.slug}</span> $ glow README.md
            </div>

            {readmeBlocks.map((block) => (
              <div key={block.heading} className="space-y-1.5">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-dusk-pink">
                  <span className="mr-1.5 text-dusk-dim">##</span>
                  {block.heading}
                </h3>
                <p className="border-l-2 border-dusk-amber/50 pl-3 font-sans text-[13px] leading-[1.6] text-[#ded8ea]">
                  {block.body}
                </p>
              </div>
            ))}

            {/* JSON Dependencies Block */}
            <div className="rounded-md border border-white/10 bg-[#08090f] p-3 font-mono text-[11.5px] leading-relaxed">
              <span className="text-dusk-amber">"dependencies"</span>
              <span className="text-dusk-dim">: [</span>
              <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1 pl-3">
                {project.dependencies.map((dep, idx) => (
                  <span key={dep} className="text-dusk-teal">
                    "{dep}"
                    {idx < project.dependencies.length - 1 ? (
                      <span className="text-dusk-dim">,</span>
                    ) : null}
                  </span>
                ))}
              </div>
              <span className="text-dusk-dim">]</span>
            </div>

            <div className="mt-auto pt-1">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-dusk-pink px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-dusk-pinkInk shadow-pill transition hover:brightness-105"
              >
                <span>Open on GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </aside>
      )}
    </motion.div>
  );
}
