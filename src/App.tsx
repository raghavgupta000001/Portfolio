import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { BootLoader } from './components/BootLoader';
import { HudShell } from './components/HudShell';
import { StagePlaceholder } from './components/StagePlaceholder';
import { useDeskAudio } from './hooks/useDeskAudio';
import { NAV_SECTIONS, type SectionId, type ViewMode } from './types/portfolio';
import { readSessionFlag, SESSION_KEYS, writeSessionFlag } from './utils/session';

export default function App() {
  const [booted, setBooted] = useState<boolean>(() =>
    readSessionFlag(SESSION_KEYS.booted)
  );
  const [activeSection, setActiveSection] = useState<SectionId>('projects');
  const [viewMode, setViewMode] = useState<ViewMode>('3d');
  const { soundEnabled, enableWithSound, enterMuted, toggleSound, playClick } = useDeskAudio();

  const completeBoot = useCallback((withSound: boolean) => {
    if (withSound) {
      enableWithSound();
    } else {
      enterMuted();
    }
    writeSessionFlag(SESSION_KEYS.booted, true);
    setBooted(true);
  }, [enableWithSound, enterMuted]);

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
        <StagePlaceholder activeSection={activeSection} viewMode={viewMode} />
      </HudShell>
    </MotionConfig>
  );
}
