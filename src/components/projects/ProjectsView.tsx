import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Wifi } from 'lucide-react';
import type { PortfolioProfile } from '../../data/profile';
import type { ProjectItem } from '../../data/projects';
import { useIstClock } from '../../hooks/useIstClock';
import { ProjectPreview } from './ProjectPreview';
import { ProjectWindow } from './ProjectWindow';

interface ProjectsViewProps {
  projects: ProjectItem[];
  profile: PortfolioProfile;
  visitorCount?: number | null;
  onInteract?: () => void;
}

export function ProjectsView({
  projects,
  profile,
  visitorCount = null,
  onInteract,
}: ProjectsViewProps) {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [minimizedId, setMinimizedId] = useState<string | null>(null);
  const { dateLabel, timeLabel } = useIstClock();

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;
  const minimizedProject = projects.find((p) => p.id === minimizedId) ?? null;

  const openProject = (project: ProjectItem) => {
    onInteract?.();
    setMinimizedId(null);
    setActiveProjectId(project.id);
  };

  const showAll = () => {
    if (activeProjectId !== null || minimizedId !== null) {
      onInteract?.();
    }
    setActiveProjectId(null);
    setMinimizedId(null);
  };

  const minimizeActive = () => {
    if (!activeProject) return;
    onInteract?.();
    setMinimizedId(activeProject.id);
    setActiveProjectId(null);
  };

  const topProjects = projects.slice(0, 3);
  const bottomProjects = projects.slice(3);

  return (
    <div className="w-full max-w-[1040px] rounded-[16px] border-2 border-[#2a2b3d] bg-[#0f1018] p-2 shadow-[0_28px_80px_rgba(0,0,0,0.9)] sm:p-3">
      {/* Hyprland Dusk Desktop Workspace */}
      <div
        className="relative flex flex-col gap-2.5 overflow-hidden rounded-[10px] border border-white/10 bg-[#12121b] p-2.5 sm:p-3"
        style={{
          backgroundImage:
            'radial-gradient(70% 80% at 85% 10%, rgba(255, 158, 187, 0.16), transparent 60%), radial-gradient(60% 70% at 0% 100%, rgba(240, 163, 94, 0.12), transparent 65%), linear-gradient(160deg, #191826, #0d0d14)',
        }}
      >
        {/* Top Tiling Bar (.dbar) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-[#0e0e16]/90 px-2.5 py-1.5 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={showAll}
              className={`rounded-md px-2 py-0.5 transition ${
                activeProject === null
                  ? 'bg-gradient-to-r from-dusk-pink to-dusk-amber font-bold text-[#17121c] shadow-sm'
                  : 'text-dusk-muted hover:bg-white/5 hover:text-dusk-text'
              }`}
            >
              0 all
            </button>
            {projects.map((project, idx) => {
              const isActive = activeProject?.id === project.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => openProject(project)}
                  className={`rounded-md px-2 py-0.5 transition ${
                    isActive
                      ? 'bg-gradient-to-r from-dusk-pink to-dusk-amber font-bold text-[#17121c] shadow-sm'
                      : 'text-dusk-muted hover:bg-white/5 hover:text-dusk-text'
                  }`}
                >
                  {idx + 1} {project.slug}
                </button>
              );
            })}
          </div>

          <div className="hidden text-center font-medium text-dusk-inkText lg:block">
            {dateLabel} <span className="ml-1 text-dusk-pink">{timeLabel.slice(0, 5)}</span>
          </div>

          <div className="hidden items-center justify-end gap-2 text-dusk-dim sm:flex">
            <span className="flex items-center gap-1.5 text-dusk-inkText">
              <span className="h-2 w-2 rounded-full bg-[#39ff88]" />
              <span>
                {visitorCount !== null ? `${visitorCount.toLocaleString()} visitors` : 'online'}
              </span>
            </span>
            <Wifi className="h-3.5 w-3.5 text-dusk-muted" />
            <span>IST</span>
          </div>
        </div>

        {/* Workspace Stage: Smoothly switches between Tiled Project Grid and Two-Pane Case Study */}
        <AnimatePresence mode="wait">
          {activeProject ? (
            <ProjectWindow
              key={activeProject.id}
              project={activeProject}
              onMinimize={minimizeActive}
              onClose={showAll}
            />
          ) : (
            <motion.div
              key="projects-grid"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[1.14fr_1fr_1fr]"
            >
              {/* Row 1: Top 3 Projects */}
              {topProjects.map((project) => (
                <ProjectTile
                  key={project.id}
                  project={project}
                  onOpen={() => openProject(project)}
                />
              ))}

              {/* Row 2 Col 1: terminal ~ $ fetch Card */}
              <div className="os-window flex flex-col overflow-hidden rounded-[8px]">
                <div className="flex h-7 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3">
                  <span className="font-mono text-[11px] text-dusk-muted">terminal</span>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                    <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                    <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between bg-[#0d0d14] p-3 font-mono text-[11px] leading-snug">
                  <div className="text-dusk-muted">
                    <span className="text-dusk-pink">{profile.handle}</span> ~ $ fetch
                  </div>

                  <div className="my-1.5 flex items-center gap-3">
                    <div className="flex h-[54px] w-[72px] shrink-0 items-center justify-center gap-3 rounded-[8px] border-2 border-[#2a2b3d] bg-dusk-pink shadow-[0_0_16px_rgba(255,158,187,0.28)]">
                      <span className="h-3.5 w-1.5 rounded-[1px] bg-[#1d1d2b]" />
                      <span className="h-3.5 w-1.5 rounded-[1px] bg-[#1d1d2b]" />
                    </div>

                    <div className="min-w-0 space-y-0.5 text-[10.5px]">
                      <div className="truncate font-bold text-dusk-pink">{profile.handle}</div>
                      <div>
                        <span className="text-dusk-dim">role </span>
                        <span className="text-dusk-inkText">Developer</span>
                      </div>
                      <div className="truncate">
                        <span className="text-dusk-dim">based </span>
                        <span className="text-dusk-inkText">{profile.location}</span>
                      </div>
                      <div>
                        <span className="text-dusk-dim">builds </span>
                        <span className="text-dusk-inkText">Systems, Web, AI</span>
                      </div>
                      <div>
                        <span className="text-dusk-dim">projects </span>
                        <span className="text-dusk-amber">{projects.length}, click one</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-1.5">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {['#ff9ebb', '#f0a35e', '#8fd3c1', '#b3a6ff', '#f4e7e2'].map((c) => (
                        <span
                          key={c}
                          className="h-2 w-3.5 rounded-[2px]"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <div className="text-dusk-dim">
                      ~ $ <span className="inline-block h-2.5 w-1.5 bg-dusk-pink align-middle" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2 Remaining Projects */}
              {bottomProjects.map((project) => (
                <ProjectTile
                  key={project.id}
                  project={project}
                  onOpen={() => openProject(project)}
                />
              ))}

              {/* 6th Grid Card when exactly 4 Projects exist */}
              {projects.length === 4 && (
                <div className="os-window flex flex-col justify-between overflow-hidden rounded-[8px]">
                  <div className="flex h-7 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3">
                    <span className="font-mono text-[11px] text-dusk-muted">{profile.domain}</span>
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                      <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                      <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between bg-[#0d0d14] p-3.5">
                    <div>
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-dusk-amber">
                        edge · cloudflare d1
                      </p>
                      <h3 className="mt-1.5 font-sans text-lg font-bold tracking-[-0.025em] text-dusk-text">
                        Systems that ship.
                      </h3>
                      <p className="mt-1.5 font-sans text-xs leading-relaxed text-dusk-muted">
                        Click any tile above to inspect its live preview and terminal{' '}
                        <code className="text-dusk-pink">glow README.md</code> writeup.
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[10.5px] text-dusk-teal">
                      <span>static /dist + d1 api</span>
                      <span className="text-dusk-pink">ready</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Minimized Window Dock Bar (if user clicks - inside case study) */}
        {minimizedProject && !activeProject && (
          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0e0e16]/90 px-3 py-1.5 font-mono text-[11px]">
            <span className="text-dusk-dim">minimized window:</span>
            <button
              type="button"
              onClick={() => openProject(minimizedProject)}
              className="rounded bg-dusk-pink/20 px-2.5 py-0.5 text-dusk-pink transition hover:bg-dusk-pink hover:text-dusk-pinkInk"
            >
              Restore {minimizedProject.name}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ProjectTile({
  project,
  onOpen,
}: {
  project: ProjectItem;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="os-window group flex flex-col overflow-hidden rounded-[8px] text-left transition duration-200 hover:-translate-y-0.5 hover:border-dusk-pink/75 hover:shadow-[0_12px_30px_rgba(255,158,187,0.14)]"
    >
      {/* Window Titlebar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3">
        <span className="truncate font-mono text-[11px] font-medium text-dusk-inkText">
          {project.name}
        </span>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
          <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
          <span className="h-2 w-2 rounded-full bg-[#3b3b50] transition group-hover:bg-dusk-pink" />
        </div>
      </div>

      {/* Live Preview */}
      <div className="h-[118px] w-full overflow-hidden bg-[#0b0d15] p-1">
        <ProjectPreview project={project} videoUrl={project.videoUrl} />
      </div>

      {/* Readable Details Footer */}
      <div className="flex flex-1 flex-col justify-between gap-1.5 border-t border-white/[0.08] bg-dusk-surface px-3 py-2.5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-sans text-[14.5px] font-bold tracking-[-0.02em] text-dusk-text transition group-hover:text-dusk-pink">
              {project.name}
            </h3>
            <span className="shrink-0 font-mono text-[10px] text-dusk-dim">{project.year}</span>
          </div>
          <p className="mt-0.5 line-clamp-2 font-sans text-[11.5px] leading-snug text-dusk-muted">
            {project.summary}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5 font-mono text-[10px]">
          <div className="flex min-w-0 items-center gap-1 overflow-hidden">
            {project.dependencies.slice(0, 2).map((dep) => (
              <span
                key={dep}
                className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-dusk-inkText/90"
              >
                {dep}
              </span>
            ))}
            {project.dependencies.length > 2 && (
              <span className="shrink-0 text-dusk-dim">+{project.dependencies.length - 2}</span>
            )}
          </div>
          <span className="inline-flex shrink-0 items-center gap-0.5 text-dusk-pink opacity-80 transition group-hover:opacity-100">
            <span>open</span>
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </button>
  );
}
