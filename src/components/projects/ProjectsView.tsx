import { useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Wifi } from 'lucide-react';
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

interface WindowState {
  id: string;
  minimized: boolean;
  maximized: boolean;
}

export function ProjectsView({
  projects,
  profile,
  visitorCount = null,
  onInteract,
}: ProjectsViewProps) {
  const viewportConstraintsRef = useRef<HTMLDivElement | null>(null);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const { dateLabel, timeLabel } = useIstClock();

  const openProject = (project: ProjectItem) => {
    onInteract?.();
    setWindows((prev) => {
      const existing = prev.find((w) => w.id === project.id);
      if (existing) {
        return [
          ...prev.filter((w) => w.id !== project.id),
          { ...existing, minimized: false },
        ];
      }
      return [...prev, { id: project.id, minimized: false, maximized: false }];
    });
  };

  const focusWindow = (id: string) => {
    setWindows((prev) => {
      const target = prev.find((w) => w.id === id);
      if (!target || prev[prev.length - 1]?.id === id) return prev;
      return [...prev.filter((w) => w.id !== id), target];
    });
  };

  const minimizeWindow = (id: string) => {
    onInteract?.();
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: true, maximized: false } : w))
    );
  };

  const toggleMaximize = (id: string) => {
    onInteract?.();
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w))
    );
  };

  const closeWindow = (id: string) => {
    onInteract?.();
    setWindows((prev) => prev.filter((w) => w.id !== id));
  };

  const visibleWindows = windows.filter((w) => !w.minimized);
  const topProjects = projects.slice(0, 3);
  const bottomProjects = projects.slice(3);

  return (
    <>
      {/* Monitor Bezel + Hyprland .desk Desktop */}
      <div className="w-full max-w-5xl rounded-[14px] border-2 border-[#2a2b3d] bg-[#0f1018] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:p-2.5">
        <div
          className="relative overflow-hidden rounded-[8px] border border-white/10 bg-[#12121b] p-2.5 sm:p-3"
          style={{
            backgroundImage:
              'radial-gradient(70% 80% at 85% 10%, rgba(255, 158, 187, 0.16), transparent 60%), radial-gradient(60% 70% at 0% 100%, rgba(240, 163, 94, 0.12), transparent 65%), linear-gradient(160deg, #191826, #0d0d14)',
          }}
        >
          {/* Hyprland 3-Column Top Bar (.dbar) */}
          <div className="mb-2.5 grid grid-cols-1 items-center gap-2 rounded-[9px] border border-white/[0.08] bg-[#0e0e15]/85 px-3 py-1.5 font-mono text-[10px] sm:grid-cols-[1fr_auto_1fr] sm:text-[11px]">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setWindows([])}
                className={`rounded px-2 py-0.5 transition ${
                  visibleWindows.length === 0
                    ? 'bg-gradient-to-r from-dusk-pink to-dusk-amber font-bold text-[#17121c]'
                    : 'text-dusk-dim hover:text-dusk-inkText'
                }`}
              >
                0 all
              </button>
              {projects.map((project, idx) => {
                const isActive = visibleWindows.some((w) => w.id === project.id);
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => openProject(project)}
                    className={`rounded px-2 py-0.5 transition ${
                      isActive
                        ? 'bg-gradient-to-r from-dusk-pink to-dusk-amber font-bold text-[#17121c]'
                        : 'text-dusk-dim hover:bg-white/5 hover:text-dusk-inkText'
                    }`}
                  >
                    {idx + 1} {project.slug}
                  </button>
                );
              })}
            </div>

            <div className="hidden text-center text-dusk-inkText sm:block">
              {dateLabel} <span className="text-dusk-pink">{timeLabel.slice(0, 5)}</span>
            </div>

            <div className="hidden items-center justify-end gap-2.5 text-dusk-dim sm:flex">
              <span className="flex items-center gap-1.5 text-dusk-inkText">
                <span className="h-1.5 w-1.5 rounded-full bg-[#39ff88]" />
                <span>
                  {visitorCount !== null
                    ? `${visitorCount.toLocaleString()} visitors`
                    : 'online'}
                </span>
              </span>
              <Wifi className="h-3 w-3 text-dusk-muted" />
              <span>IST</span>
            </div>
          </div>

          {/* Hyprland 3x2 Tiling Grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Row 1: First 3 Projects */}
            {topProjects.map((project) => (
              <ProjectTile
                key={project.id}
                project={project}
                isOpen={visibleWindows.some((w) => w.id === project.id)}
                onOpen={() => openProject(project)}
              />
            ))}

            {/* Row 2 Col 1: terminal ~ $ fetch (pink CRT face + specs) */}
            <div className="os-window flex flex-col overflow-hidden rounded-[6px]">
              <div className="flex h-7 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-2.5">
                <span className="font-mono text-[10px] text-dusk-muted">terminal</span>
                <div className="flex items-center gap-1" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                  <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                  <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between bg-[#0d0d14] p-3 font-mono text-[10px] leading-relaxed">
                <div className="text-dusk-muted">
                  <span className="text-dusk-pink">raghav@desk</span> ~ $ fetch
                </div>

                <div className="my-2 flex items-center gap-3">
                  {/* Mini Pink CRT Face (.tvface) */}
                  <div className="flex h-[56px] w-[74px] shrink-0 items-center justify-center gap-3 rounded-[7px] border-2 border-[#2a2b3d] bg-dusk-pink shadow-[0_0_16px_rgba(255,158,187,0.25)]">
                    <span className="h-3.5 w-1.5 rounded-[1px] bg-[#1d1d2b]" />
                    <span className="h-3.5 w-1.5 rounded-[1px] bg-[#1d1d2b]" />
                  </div>

                  <div className="min-w-0 space-y-0.5 text-[10px]">
                    <div className="font-bold text-dusk-pink">{profile.handle}</div>
                    <div>
                      <span className="text-dusk-dim">role </span>
                      <span className="text-dusk-inkText">Developer</span>
                    </div>
                    <div>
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

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {['#ff9ebb', '#f0a35e', '#8fd3c1', '#b3a6ff', '#f4e7e2'].map((c) => (
                      <span
                        key={c}
                        className="h-2.5 w-3.5 rounded-[2px]"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="text-dusk-dim">
                    {profile.handle} ~ $ <span className="inline-block h-2.5 w-1.5 bg-dusk-pink align-middle" />
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2 Remaining Projects */}
            {bottomProjects.map((project) => (
              <ProjectTile
                key={project.id}
                project={project}
                isOpen={visibleWindows.some((w) => w.id === project.id)}
                onOpen={() => openProject(project)}
              />
            ))}

            {/* Fill 6th grid slot cleanly if exactly 4 projects exist */}
            {projects.length === 4 && (
              <div className="os-window flex flex-col overflow-hidden rounded-[6px]">
                <div className="flex h-7 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-2.5">
                  <span className="font-mono text-[10px] text-dusk-muted">raghavgupta.tech</span>
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                    <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                    <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between bg-[#0d0d14] p-3.5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-amber">
                      edge · cloudflare d1
                    </p>
                    <h3 className="mt-1.5 font-sans text-lg font-bold tracking-[-0.02em] text-dusk-text">
                      Systems that ship.
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-dusk-muted">
                      Click any tile to launch its live preview and terminal{' '}
                      <code className="text-dusk-pink">glow README.md</code> inspector.
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[10px] text-dusk-teal">
                    <span>static /dist + d1 api</span>
                    <span className="text-dusk-pink">ready</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Safe Viewport Window Layer (strictly between Top HUD and Tasks/Bottom Dock) */}
      <div
        ref={viewportConstraintsRef}
        className={`pointer-events-none fixed inset-x-3 top-14 z-30 sm:inset-x-6 sm:top-[4.5rem] ${
          windows.length > 0
            ? 'bottom-[calc(6.75rem+env(safe-area-inset-bottom))] sm:bottom-[6.75rem]'
            : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] sm:bottom-20'
        }`}
      >
        <AnimatePresence>
          {visibleWindows.map((win, idx) => {
            const project = projects.find((p) => p.id === win.id);
            if (!project) return null;

            return (
              <ProjectWindow
                key={win.id}
                project={project}
                zIndex={31 + idx}
                offsetIndex={idx}
                isMaximized={win.maximized}
                constraintsRef={viewportConstraintsRef}
                onFocus={() => focusWindow(win.id)}
                onMinimize={() => minimizeWindow(win.id)}
                onToggleMaximize={() => toggleMaximize(win.id)}
                onClose={() => closeWindow(win.id)}
              />
            );
          })}
        </AnimatePresence>
      </div>

      {/* Floating Task Strip above Bottom Dock */}
      {windows.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-3 sm:bottom-[4.5rem]">
          <div className="crt-hud pointer-events-auto flex max-w-full flex-wrap items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[10px] shadow-hud">
            <span className="uppercase tracking-[0.12em] text-dusk-dim">tasks:</span>
            {windows.map((win) => {
              const proj = projects.find((p) => p.id === win.id);
              if (!proj) return null;
              const isTop =
                !win.minimized &&
                visibleWindows[visibleWindows.length - 1]?.id === win.id;
              return (
                <button
                  key={win.id}
                  type="button"
                  onClick={() => openProject(proj)}
                  className={`rounded px-2 py-0.5 transition ${
                    win.minimized
                      ? 'bg-dusk-terminal text-dusk-muted hover:text-dusk-pink'
                      : isTop
                        ? 'bg-dusk-pink font-bold text-dusk-pinkInk'
                        : 'bg-white/10 text-dusk-inkText hover:text-dusk-pink'
                  }`}
                >
                  {proj.name}
                  {win.minimized ? ' (min)' : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

function ProjectTile({
  project,
  isOpen,
  onOpen,
}: {
  project: ProjectItem;
  isOpen: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group flex flex-col overflow-hidden rounded-[6px] text-left transition ${
        isOpen ? 'os-window-active' : 'os-window hover:border-dusk-pink/70'
      }`}
    >
      {/* Mini Titlebar */}
      <div className="flex h-7 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-2.5">
        <span className="truncate font-mono text-[10px] text-dusk-inkText">
          {project.name}
        </span>
        <div className="flex items-center gap-1" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
          <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
          <span className="h-2 w-2 rounded-full bg-[#3b3b50] transition group-hover:bg-dusk-pink" />
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="h-[172px] w-full overflow-hidden bg-[#0b0d15]">
        <ProjectPreview project={project} videoUrl={project.videoUrl} />
      </div>

      {/* Bottom Meta Strip */}
      <div className="flex items-baseline gap-2 border-t border-white/[0.08] bg-dusk-surface px-2.5 py-2">
        <span className="shrink-0 font-sans text-xs font-semibold tracking-[-0.02em] text-dusk-text group-hover:text-dusk-pink">
          {project.name}
        </span>
        <span className="truncate font-sans text-[11px] text-dusk-dim">
          {project.summary}
        </span>
      </div>
    </button>
  );
}
