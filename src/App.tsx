import { useEffect, useState } from 'react';
import { HudShell } from './components/HudShell';
import { StagePlaceholder } from './components/StagePlaceholder';
import { NAV_SECTIONS, type SectionId, type ViewMode } from './types/portfolio';

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('projects');
  const [viewMode, setViewMode] = useState<ViewMode>('3d');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const idx = Number(event.key) - 1;
      if (idx >= 0 && idx < NAV_SECTIONS.length) {
        setActiveSection(NAV_SECTIONS[idx].id);
      } else if (event.key.toLowerCase() === 'v') {
        setViewMode((prev) => (prev === '3d' ? 'flat' : '3d'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <HudShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      viewMode={viewMode}
      onToggleViewMode={() => setViewMode((prev) => (prev === '3d' ? 'flat' : '3d'))}
    >
      <StagePlaceholder activeSection={activeSection} viewMode={viewMode} />
    </HudShell>
  );
}
