import { useEffect, type RefObject } from 'react';
import { motion, useDragControls, useMotionValue } from 'framer-motion';
import { ExternalLink, Maximize2, Minimize2, Minus, X } from 'lucide-react';
import type { ProjectItem } from '../../data/projects';
import { ProjectPreview } from './ProjectPreview';

interface ProjectWindowProps {
  project: ProjectItem;
  zIndex: number;
  offsetIndex: number;
  isMaximized: boolean;
  constraintsRef: RefObject<HTMLDivElement | null>;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
}

export function ProjectWindow({
  project,
  zIndex,
  offsetIndex,
  isMaximized,
  constraintsRef,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
}: ProjectWindowProps) {
  const dragControls = useDragControls();
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  // Clear any drag translation whenever the window toggles maximized/restored
  useEffect(() => {
    dragX.set(0);
    dragY.set(0);
  }, [isMaximized, dragX, dragY]);

  const readmeBlocks = [
    { heading: 'Why I built it', body: project.whyBuilt },
    { heading: 'What it does', body: project.whatItDoes },
    { heading: "How it's built", body: project.howBuilt },
    { heading: 'Decisions worth noting', body: project.decisionsWorthNoting },
  ];

  // Clamp cascade so multi-window offsets stay cleanly inside the safe viewport
  const cascadeStep = Math.min(offsetIndex, 3) * 14;

  return (
    <motion.article
      drag={!isMaximized}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={constraintsRef}
      onPointerDown={onFocus}
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 10 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      style={{
        x: dragX,
        y: dragY,
        zIndex,
        top: isMaximized ? 0 : cascadeStep,
      }}
      className={`os-window-active pointer-events-auto absolute flex flex-col overflow-hidden rounded-os shadow-os ${
        isMaximized
          ? 'inset-0 h-full w-full'
          : 'inset-x-0 mx-auto max-h-[calc(100%-2.5rem)] w-full max-w-4xl'
      }`}
    >
      {/* Draggable Title Bar */}
      <div
        onPointerDown={(event) => {
          onFocus();
          if (!isMaximized) {
            dragControls.start(event);
          }
        }}
        className={`flex h-9 shrink-0 select-none items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3.5 ${
          isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] tracking-[0.05em] text-dusk-inkText">
          <span className="h-2 w-2 shrink-0 rounded-full bg-dusk-pink" />
          <span className="truncate">{project.name}</span>
          <span className="hidden text-dusk-dim sm:inline">· {project.category}</span>
        </div>

        {/* OS Window Controls: - □ × */}
        <div
          className="flex items-center gap-1"
          onPointerDown={(event) => event.stopPropagation()}
        >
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
            onClick={onToggleMaximize}
            aria-label={isMaximized ? `Restore ${project.name}` : `Maximize ${project.name}`}
            title={isMaximized ? 'Restore' : 'Maximize'}
            className="flex h-6 w-6 items-center justify-center rounded text-dusk-muted transition hover:bg-white/10 hover:text-dusk-text"
          >
            {isMaximized ? (
              <Minimize2 className="h-3 w-3" />
            ) : (
              <Maximize2 className="h-3 w-3" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${project.name}`}
            title="Close"
            className="flex h-6 w-6 items-center justify-center rounded text-dusk-muted transition hover:bg-dusk-pink hover:text-dusk-pinkInk"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Two-Pane Body (.case layout) */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto bg-dusk-terminal/95 p-4 md:grid-cols-[1.25fr_1fr] md:p-5">
        {/* Left Pane: Title + Tagline + Live Preview / Optional Video */}
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="font-sans text-2xl font-bold tracking-[-0.03em] text-dusk-text sm:text-3xl">
              {project.name}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-dusk-muted sm:text-sm">
              {project.summary}
            </p>
          </div>

          <ProjectPreview project={project} videoUrl={project.videoUrl} />

          <div className="flex items-center justify-between gap-2 rounded-md border border-white/10 bg-dusk-surface/60 px-3 py-2 font-mono text-[11px]">
            <span className="shrink-0 text-dusk-dim">repo</span>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="flex min-w-0 items-center gap-1.5 truncate text-dusk-pink transition hover:text-dusk-pinkSoft"
            >
              <span className="truncate">github.com/raghavgupta000001/{project.slug}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>
        </div>

        {/* Right Pane: Terminal glow README.md */}
        <div className="flex flex-col rounded-md border border-white/10 bg-[#0b0d14] p-4 font-mono text-xs leading-relaxed">
          <div className="border-b border-white/10 pb-2.5 text-[11px] text-dusk-inkText">
            <span className="text-dusk-teal">~/projects/{project.slug}</span>{' '}
            <span className="text-dusk-pink">$</span> glow README.md
          </div>

          <div className="mt-3 space-y-3 text-[12px]">
            {readmeBlocks.map((block) => (
              <div key={block.heading}>
                <h4 className="font-semibold text-dusk-pink">
                  <span className="mr-1.5 text-[#5d5670]">##</span>
                  {block.heading}
                </h4>
                <p className="mt-1 font-sans text-[13px] leading-relaxed text-[#cfc8da]">
                  {block.body}
                </p>
              </div>
            ))}

            {/* JSON-style dependencies block */}
            <div className="rounded border border-white/10 bg-black/40 p-3 text-[11px]">
              <span className="text-dusk-amber">&quot;dependencies&quot;</span>
              <span className="text-dusk-muted">: [</span>
              <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1 pl-3">
                {project.dependencies.map((dep, idx) => (
                  <span key={dep} className="text-dusk-teal">
                    &quot;{dep}&quot;
                    {idx < project.dependencies.length - 1 ? (
                      <span className="text-dusk-muted">,</span>
                    ) : null}
                  </span>
                ))}
              </div>
              <span className="text-dusk-muted">]</span>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
