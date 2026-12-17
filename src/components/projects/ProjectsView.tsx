import { useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FolderOpen, Terminal } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../../data/projects';
import { ProjectWindow } from './ProjectWindow';

interface ProjectsViewProps {
  onInteract?: () => void;
}

interface WindowState {
  id: string;
  minimized: boolean;
  maximized: boolean;
}

export function ProjectsView({ onInteract }: ProjectsViewProps) {
  const constraintsRef = useRef<HTMLDivElement | null>(null);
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
    <div
      ref={constraintsRef}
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
          {PROJECTS.map((project, idx) => {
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

        <span className="text-[10px] uppercase tracking-[0.12em] text-dusk-dim">
          click tile to launch window
        </span>
      </div>

      {/* 2x2 Project Tiles Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {PROJECTS.map((project) => {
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

      {/* Minimized / Open Window Taskbar */}
      {windows.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 font-mono text-[11px]">
          <span className="text-[10px] uppercase tracking-[0.12em] text-dusk-dim">tasks:</span>
          {windows.map((win) => {
            const proj = PROJECTS.find((p) => p.id === win.id);
            if (!proj) return null;
            return (
              <button
                key={win.id}
                type="button"
                onClick={() => openProject(proj)}
                className={`rounded border px-2.5 py-1 transition ${
                  win.minimized
                    ? 'border-white/10 bg-dusk-terminal text-dusk-muted hover:border-dusk-pink/50'
                    : 'border-dusk-pink/50 bg-dusk-pink/15 text-dusk-pink'
                }`}
              >
                {proj.name}
                {win.minimized ? ' (min)' : ''}
              </button>
            );
          })}
        </div>
      )}

      {/* Draggable Open OS Windows */}
      <AnimatePresence>
        {visibleWindows.map((win, idx) => {
          const project = PROJECTS.find((p) => p.id === win.id);
          if (!project) return null;

          return (
            <ProjectWindow
              key={win.id}
              project={project}
              zIndex={40 + idx}
              offsetIndex={idx}
              isMaximized={win.maximized}
              constraintsRef={constraintsRef}
              onFocus={() => focusWindow(win.id)}
              onMinimize={() => minimizeWindow(win.id)}
              onToggleMaximize={() => toggleMaximize(win.id)}
              onClose={() => closeWindow(win.id)}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}

