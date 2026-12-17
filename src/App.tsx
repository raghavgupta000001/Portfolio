import { useCallback, useEffect, useState } from 'react';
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

export default function App() {
  const [booted, setBooted] = useState<boolean>(() =>
    readSessionFlag(SESSION_KEYS.booted)
  );
  const [activeSection, setActiveSection] = useState<SectionId>('projects');
  const [viewMode, setViewMode] = useState<ViewMode>('flat');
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
      playClick('soft');
    },
    [playClick]
  );

  const handleToggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === '3d' ? 'flat' : '3d'));
    playClick('soft');
  }, [playClick]);

  useEffect(() => {
    if (!booted) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const idx = Number(event.key) - 1;
      if (idx >= 0 && idx < NAV_SECTIONS.length) {
        handleSelectSection(NAV_SECTIONS[idx].id);
      } else if (event.key.toLowerCase() === 'v') {
        handleToggleViewMode();
      } else if (event.key.toLowerCase() === 'm') {
        toggleSound();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [booted, handleSelectSection, handleToggleViewMode, toggleSound]);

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

      <HudShell
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex w-full justify-center"
          >
            {activeSection === 'projects' && (
              <ProjectsView onInteract={() => playClick('soft')} />
            )}
            {activeSection === 'experience' && (
              <ExperienceView onInteract={() => playClick('soft')} />
            )}
            {activeSection === 'about' && (
              <AboutView onInteract={() => playClick('soft')} />
            )}
            {activeSection === 'contact' && (
              <ContactView onInteract={() => playClick('soft')} />
            )}
          </motion.div>
        </AnimatePresence>
      </HudShell>
    </MotionConfig>
  );
}
