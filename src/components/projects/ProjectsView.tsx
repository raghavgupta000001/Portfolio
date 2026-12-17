import { useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FolderOpen, Terminal } from 'lucide-react';
import type { ProjectItem } from '../../data/projects';
import { ProjectWindow } from './ProjectWindow';

interface ProjectsViewProps {
  projects: ProjectItem[];
  onInteract?: () => void;
}

interface WindowState {
  id: string;
  minimized: boolean;
  maximized: boolean;
}

export function ProjectsView({ projects, onInteract }: ProjectsViewProps) {
  const viewportConstraintsRef = useRef<HTMLDivElement | null>(null);
  const [windows, setWindows] = useState<WindowState[]>([]);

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

  return (
    <>
      <div
        className="relative w-full max-w-5xl rounded-os border border-white/10 bg-dusk-desk/85 p-4 shadow-os sm:p-5"
        style={{
          backgroundImage:
            'radial-gradient(70% 80% at 85% 10%, rgba(255, 158, 187, 0.14), transparent 60%), radial-gradient(60% 70% at 0% 100%, rgba(240, 163, 94, 0.10), transparent 65%)',
        }}
      >
        {/* Hyprland-style Desktop Top Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0e0e15]/85 px-3 py-2 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-gradient-to-r from-dusk-pink to-dusk-amber px-2 py-0.5 font-bold text-dusk-pinkInk">
              0 all
            </span>
            {projects.map((project, idx) => {
              const win = windows.find((w) => w.id === project.id);
              const isActive = Boolean(win && !win.minimized);
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => openProject(project)}
                  className={`rounded px-2 py-0.5 transition ${
                    isActive
                      ? 'bg-white/15 text-dusk-pink'
                      : 'text-dusk-dim hover:bg-white/5 hover:text-dusk-inkText'
                  }`}
                >
                  {idx + 1} {project.slug}
                </button>
              );
            })}
          </div>

          <span className="hidden text-[10px] uppercase tracking-[0.12em] text-dusk-dim sm:inline">
            click tile to launch window
          </span>
        </div>

        {/* 2x2 Project Tiles Grid */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {projects.map((project) => {
            const isOpen = windows.some((w) => w.id === project.id && !w.minimized);
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => openProject(project)}
                className={`group flex flex-col overflow-hidden rounded-os text-left transition ${
                  isOpen ? 'os-window-active' : 'os-window hover:border-dusk-pink/60'
                }`}
              >
                {/* Tile Mini Titlebar */}
                <div className="flex h-8 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3">
                  <div className="flex items-center gap-2 font-mono text-[10px] text-dusk-muted">
                    <Terminal className="h-3 w-3 text-dusk-pink" />
                    <span>~/projects/{project.slug}</span>
                  </div>
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                    <span className="h-2 w-2 rounded-full bg-[#3b3b50]" />
                    <span className="h-2 w-2 rounded-full bg-[#3b3b50] transition group-hover:bg-dusk-pink" />
                  </div>
                </div>

                {/* Tile Content */}
                <div className="flex flex-1 flex-col justify-between bg-dusk-surface/85 p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-amber">
                        {project.category}
                      </span>
                      <span className="font-mono text-[10px] text-dusk-dim">{project.year}</span>
                    </div>

                    <h2 className="mt-1.5 font-sans text-lg font-semibold tracking-[-0.02em] text-dusk-text transition group-hover:text-dusk-pink">
                      {project.name}
                    </h2>

                    <p className="mt-1.5 text-sm leading-relaxed text-dusk-muted">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px]">
                    <div className="flex flex-wrap gap-1.5">
                      {project.dependencies.slice(0, 3).map((dep) => (
                        <span
                          key={dep}
                          className="rounded bg-dusk-terminal px-1.5 py-0.5 text-dusk-teal"
                        >
                          {dep}
                        </span>
                      ))}
                    </div>
                    <span className="flex items-center gap-1 text-dusk-pink opacity-85 group-hover:opacity-100">
                      <FolderOpen className="h-3 w-3" />
                      <span>open</span>
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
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

      {/* Floating Task Strip above Bottom Dock (always reachable even when windows are open) */}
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
                        ? 'bg-dusk-pink text-dusk-pinkInk font-bold'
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
