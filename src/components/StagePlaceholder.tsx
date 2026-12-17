import { AnimatePresence, motion } from 'framer-motion';
import { Terminal } from 'lucide-react';
import { NAV_SECTIONS, type SectionId, type ViewMode } from '../types/portfolio';

interface StagePlaceholderProps {
  activeSection: SectionId;
  viewMode: ViewMode;
}

export function StagePlaceholder({ activeSection, viewMode }: StagePlaceholderProps) {
  const section = NAV_SECTIONS.find((item) => item.id === activeSection) ?? NAV_SECTIONS[0];

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={`${section.id}-${viewMode}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="os-window-active w-full max-w-3xl overflow-hidden rounded-os shadow-os"
      >
        {/* OS Window Title Bar */}
        <div className="flex h-9 items-center justify-between border-b border-black/40 bg-dusk-titlebar px-3.5">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-dusk-inkText">
            <Terminal className="h-3.5 w-3.5 text-dusk-pink" />
            <span>{section.windowTitle}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded bg-dusk-terminal/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-dusk-amber">
              {viewMode === '3d' ? '3d-room' : 'flat-view'}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#3b3b50]" />
              <span className="h-2.5 w-2.5 rounded-full bg-dusk-pink/80" />
            </div>
          </div>
        </div>

        {/* OS Terminal / Viewport Body */}
        <div className="bg-dusk-terminal/95 p-5 sm:p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-dusk-pink">
            // section {section.index} · {section.label}
          </p>
          <h1 className="mt-2 font-sans text-2xl font-bold tracking-[-0.03em] text-dusk-text sm:text-3xl">
            {section.label}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-dusk-muted sm:text-base">
            {section.tagline}
          </p>

          <div className="mt-6 rounded-md border border-white/10 bg-dusk-surface/70 p-4 font-mono text-xs leading-relaxed text-dusk-dim">
            <div>
              <span className="text-dusk-teal">$</span> domain: <span className="text-dusk-inkText">raghavgupta.tech</span>
            </div>
            <div>
              <span className="text-dusk-teal">$</span> mode: <span className="text-dusk-amber">{viewMode === '3d' ? '3D Room (viewport ready)' : 'Flat View (accessible layout)'}</span>
            </div>
            <div>
              <span className="text-dusk-teal">$</span> status: <span className="text-dusk-pink">hud shell mounted · awaiting module content</span>
            </div>
          </div>
        </div>
      </motion.section>
    </AnimatePresence>
  );
}

