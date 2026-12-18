import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Wifi } from 'lucide-react';
import type { PortfolioProfile } from '../../data/profile';
import type { ProjectItem } from '../../data/projects';
import { useIstClock } from '../../hooks/useIstClock';
import { ProjectWindow } from './ProjectWindow';

interface ProjectsViewProps {
  projects: ProjectItem[];
  profile: PortfolioProfile;
  visitorCount?: number | null;
  is3dMonitor?: boolean;
  embedded3d?: boolean;
  onInteract?: () => void;
}

export function ProjectsView({
  projects,
  profile: _profile,
  visitorCount = null,
  is3dMonitor = false,
  embedded3d = false,
  onInteract,
}: ProjectsViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { timeLabel } = useIstClock();

  const safeIndex = projects.length > 0 ? activeIndex % projects.length : 0;
  const activeProject = projects[safeIndex] ?? null;

  const selectIndex = (index: number) => {
    if (projects.length === 0) return;
    onInteract?.();
    setActiveIndex(((index % projects.length) + projects.length) % projects.length);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (projects.length <= 1) return;

      if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % projects.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [projects.length]);

  if (!activeProject) {
    return (
      <div className="os-window w-full max-w-2xl rounded-xl p-6 text-center font-mono text-xs text-dusk-muted">
        No published projects found in D1.
      </div>
    );
  }

  const monitorScreen = (
    <div
      className={`relative flex flex-col overflow-hidden border border-white/10 bg-[#12121b] ${
        embedded3d
          ? 'h-full w-full gap-2.5 rounded-[6px] p-3'
          : 'gap-3 rounded-[10px] p-3 sm:p-4'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(75% 85% at 85% 10%, rgba(255, 158, 187, 0.14), transparent 60%), radial-gradient(60% 70% at 0% 100%, rgba(240, 163, 94, 0.1), transparent 65%), linear-gradient(160deg, #191826, #0d0d14)',
      }}
    >
        {/* Simple Project Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-white/[0.08] bg-[#0e0e16]/90 px-2.5 py-2 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {projects.map((project, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => selectIndex(idx)}
                  className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-[11px] transition sm:min-h-[30px] sm:py-1 sm:text-xs ${
                    isSelected
                      ? 'bg-gradient-to-r from-dusk-pink to-dusk-amber font-bold text-[#17121c] shadow-sm'
                      : 'text-dusk-muted hover:bg-white/[0.06] hover:text-dusk-text'
                  }`}
                >
                  <span className="mr-1 opacity-75">0{idx + 1}</span>
                  <span>{project.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {visitorCount !== null && (
              <span className="hidden items-center gap-1.5 pr-1 text-[11px] text-dusk-dim xl:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#39ff88]" />
                <span>{visitorCount.toLocaleString()}</span>
              </span>
            )}

            <span className="hidden items-center gap-1.5 pr-1 text-[11px] text-dusk-dim md:flex">
              <Wifi className="h-3 w-3" />
              <span>{timeLabel.slice(0, 5)}</span>
            </span>

            {projects.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => selectIndex(safeIndex - 1)}
                  aria-label="Previous project"
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-dusk-muted transition hover:border-dusk-pink/60 hover:text-dusk-pink sm:h-7 sm:w-7"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[46px] text-center text-[11px] tabular-nums text-dusk-inkText">
                  {String(safeIndex + 1).padStart(2, '0')}/{String(projects.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => selectIndex(safeIndex + 1)}
                  aria-label="Next project"
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-dusk-muted transition hover:border-dusk-pink/60 hover:text-dusk-pink sm:h-7 sm:w-7"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Focused Single Project Showcase */}
        <AnimatePresence mode="wait">
          <ProjectWindow
            key={activeProject.id}
            project={activeProject}
            is3dMonitor={is3dMonitor}
            embedded3d={embedded3d}
          />
        </AnimatePresence>
    </div>
  );

  if (embedded3d) {
    return monitorScreen;
  }

  return (
    <div
      className={`w-full rounded-[16px] border-2 border-[#2a2c3d] bg-[#0f1018] p-2 shadow-[0_28px_85px_rgba(0,0,0,0.92)] sm:p-2.5 ${
        is3dMonitor ? 'max-w-[820px]' : 'max-w-5xl'
      }`}
    >
      {monitorScreen}
    </div>
  );
}
