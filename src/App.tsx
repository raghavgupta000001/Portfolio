import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AboutView } from './components/about/AboutView';
import { BootLoader } from './components/BootLoader';
import { ContactView } from './components/contact/ContactView';
import { ExperienceView } from './components/experience/ExperienceView';
import { HudShell } from './components/HudShell';
import { ProjectsView } from './components/projects/ProjectsView';
import { useDeskAudio } from './hooks/useDeskAudio';
import { NAV_SECTIONS, type SectionId, type ViewMode } from './types/portfolio';
import { readSessionFlag, SESSION_KEYS, writeSessionFlag } from './utils/session';
import { isSmallViewport, supportsWebGL } from './utils/webgl';

const RoomScene = lazy(() => import('./components/room3d/RoomScene'));

export default function App() {
  const canUse3d = useMemo(() => supportsWebGL() && !isSmallViewport(), []);

  const [booted, setBooted] = useState<boolean>(() =>
    readSessionFlag(SESSION_KEYS.booted)
  );
  const [activeSection, setActiveSection] = useState<SectionId>('projects');
  const [dockedSection, setDockedSection] = useState<SectionId | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(() => (canUse3d ? '3d' : 'flat'));
  const { soundEnabled, enableWithSound, enterMuted, toggleSound, playClick } = useDeskAudio();

  const completeBoot = useCallback(
    (withSound: boolean) => {
      if (withSound) {
        enableWithSound();
      } else {
        enterMuted();
      }
      writeSessionFlag(SESSION_KEYS.booted, true);
      setBooted(true);
    },
    [enableWithSound, enterMuted]
  );

  const handleSelectSection = useCallback(
    (section: SectionId) => {
      setActiveSection(section);
      if (viewMode === '3d') {
        setDockedSection(section);
      }
      playClick('soft');
    },
    [playClick, viewMode]
  );

  const handleBackToRoom = useCallback(() => {
    setDockedSection(null);
    playClick('soft');
  }, [playClick]);

  const handleToggleViewMode = useCallback(() => {
    setViewMode((prev) => {
      if (prev === '3d') return 'flat';
      if (!canUse3d) return 'flat';
      setDockedSection(null);
      return '3d';
    });
    playClick('soft');
  }, [canUse3d, playClick]);

  useEffect(() => {
    if (!booted) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const idx = Number(event.key) - 1;
      if (idx >= 0 && idx < NAV_SECTIONS.length) {
        handleSelectSection(NAV_SECTIONS[idx].id);
      } else if (event.key === 'Escape' && viewMode === '3d' && dockedSection) {
        handleBackToRoom();
      } else if (event.key.toLowerCase() === 'v') {
        handleToggleViewMode();
      } else if (event.key.toLowerCase() === 'm') {
        toggleSound();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    booted,
    dockedSection,
    handleBackToRoom,
    handleSelectSection,
    handleToggleViewMode,
    toggleSound,
    viewMode,
  ]);

  const showSectionPanel = viewMode === 'flat' || dockedSection !== null;
  const visibleSection = viewMode === '3d' ? dockedSection ?? activeSection : activeSection;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {!booted && (
          <BootLoader
            onEnterWithSound={() => completeBoot(true)}
            onEnterWithout={() => completeBoot(false)}
          />
        )}
      </AnimatePresence>

      {viewMode === '3d' && canUse3d && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-0 flex items-center justify-center bg-dusk-inkDeep font-mono text-xs uppercase tracking-[0.16em] text-dusk-muted">
              initializing 3d desk...
            </div>
          }
        >
          <RoomScene
            dockedSection={dockedSection}
            onSelectHotspot={handleSelectSection}
            onBackToRoom={handleBackToRoom}
          />
        </Suspense>
      )}

      <HudShell
        activeSection={viewMode === '3d' ? dockedSection : activeSection}
        onSelectSection={handleSelectSection}
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        canUse3d={canUse3d}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      >
        <AnimatePresence mode="wait">
          {showSectionPanel && (
            <motion.div
              key={`${viewMode}-${visibleSection}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="relative z-10 flex w-full justify-center"
            >
              {visibleSection === 'projects' && (
                <ProjectsView onInteract={() => playClick('soft')} />
              )}
              {visibleSection === 'experience' && (
                <ExperienceView onInteract={() => playClick('soft')} />
              )}
              {visibleSection === 'about' && (
                <AboutView onInteract={() => playClick('soft')} />
              )}
              {visibleSection === 'contact' && (
                <ContactView onInteract={() => playClick('soft')} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </HudShell>
    </MotionConfig>
  );
}
