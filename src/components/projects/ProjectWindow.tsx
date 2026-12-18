import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import type { ProjectItem } from '../../data/projects';
import { ProjectPreview } from './ProjectPreview';

interface ProjectWindowProps {
  project: ProjectItem;
  is3dMonitor?: boolean;
  embedded3d?: boolean;
}

export function ProjectWindow({
  project,
  is3dMonitor = false,
  embedded3d = false,
}: ProjectWindowProps) {
  const readmeBlocks = [
    { heading: 'Why I built it', body: project.whyBuilt },
    { heading: 'What it does', body: project.whatItDoes },
    { heading: "How it's built", body: project.howBuilt },
    { heading: 'Decisions worth noting', body: project.decisionsWorthNoting },
  ].filter((block) => block.body.trim().length > 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.985 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={`grid grid-cols-1 gap-3 lg:grid-cols-[1.06fr_1fr] ${
        embedded3d ? 'min-h-0 flex-1' : ''
      }`}
    >
      {/* Left Pane: Simple Readable Project Overview + Visual Showcase */}
      <article className="os-window-active flex flex-col justify-between overflow-hidden rounded-[10px]">
        <div className="flex flex-1 flex-col justify-between gap-3.5 bg-[#0c0d16] p-4 sm:p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dusk-pink">
                {project.category}
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-dusk-amber">
                {project.year}
              </span>
            </div>

            <h2 className="mt-1.5 font-sans text-2xl font-bold tracking-[-0.03em] text-dusk-text sm:text-[28px]">
              {project.name}
            </h2>
            <p className="mt-1.5 font-sans text-[13.5px] leading-relaxed text-[#cfc8dc] sm:text-sm">
              {project.summary}
            </p>
          </div>

          <div className={embedded3d ? 'h-[150px] w-full' : 'h-[190px] w-full sm:h-[212px]'}>
            <ProjectPreview project={project} videoUrl={project.videoUrl} expanded />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {project.dependencies.slice(0, 4).map((dep) => (
                <span
                  key={dep}
                  className="rounded-md bg-white/[0.06] px-2 py-1 text-dusk-inkText/90"
                >
                  {dep}
                </span>
              ))}
            </div>

            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-dusk-pink px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-dusk-pinkInk shadow-pill transition hover:brightness-105"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </article>

      {/* Right Pane: Clean Terminal README Inspector */}
      <aside className="os-window flex flex-col overflow-hidden rounded-[10px]">
        <div className="flex h-9 shrink-0 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3.5">
          <span className="truncate font-mono text-xs text-dusk-muted">
            terminal · <span className="text-dusk-inkText">~/projects/{project.slug}</span>
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
            <span className="h-2.5 w-2.5 rounded-full bg-dusk-pink/80" />
          </div>
        </div>

        <div
          className={`dark-scroll flex flex-1 flex-col gap-3.5 bg-[#0d0e16] p-4 sm:p-5 ${
            embedded3d
              ? 'max-h-[385px] overflow-y-auto'
              : is3dMonitor
                ? 'lg:max-h-[405px] lg:overflow-y-auto'
                : 'lg:max-h-[450px] lg:overflow-y-auto'
          }`}
        >
          <div className="font-mono text-xs text-dusk-teal">
            <span className="text-dusk-pink">~/projects/{project.slug}</span> $ glow README.md
          </div>

          {readmeBlocks.map((block) => (
            <div key={block.heading} className="space-y-1">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-dusk-pink">
                <span className="mr-1.5 text-dusk-dim">##</span>
                {block.heading}
              </h3>
              <p className="border-l-2 border-dusk-amber/55 pl-3 font-sans text-[13.5px] leading-[1.6] text-[#e1dbe9]">
                {block.body}
              </p>
            </div>
          ))}

          <div className="mt-auto rounded-lg border border-white/10 bg-[#080910] p-3 font-mono text-xs leading-relaxed">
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
        </div>
      </aside>
    </motion.div>
  );
}
