import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AboutView } from './components/about/AboutView';
import { BootLoader } from './components/BootLoader';
import { ContactView } from './components/contact/ContactView';
import { ExperienceView } from './components/experience/ExperienceView';
import { HudShell } from './components/HudShell';
import { ProjectsView } from './components/projects/ProjectsView';
import type { RoomExperienceItem } from './components/room3d/DeskObjects';
import { RoomErrorBoundary } from './components/room3d/RoomErrorBoundary';
import { useDeskAudio } from './hooks/useDeskAudio';
import { usePortfolioData } from './hooks/usePortfolioData';
import { useVisitorCount } from './hooks/useVisitorCount';
import { NAV_SECTIONS, type SectionId, type ViewMode } from './types/portfolio';
import { readSessionFlag, SESSION_KEYS, writeSessionFlag } from './utils/session';
import { isSmallViewport, supportsWebGL } from './utils/webgl';

const RoomScene = lazy(() => import('./components/room3d/RoomScene'));
const AdminPage = lazy(() => import('./components/admin/AdminPage'));

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

export default function App() {
  const [adminRoute, setAdminRoute] = useState<boolean>(() => isAdminPath());

  useEffect(() => {
    const onPopState = () => setAdminRoute(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (adminRoute) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center font-mono text-xs uppercase tracking-[0.16em] text-dusk-muted">
            loading admin dashboard...
          </div>
        }
      >
        <AdminPage />
      </Suspense>
    );
  }

  return <PortfolioApp />;
}

function PortfolioApp() {
  const [webglReady, setWebglReady] = useState<boolean>(() => supportsWebGL());
  const [smallViewport, setSmallViewport] = useState<boolean>(() => isSmallViewport());
  const canUse3d = webglReady && !smallViewport;

  const [booted, setBooted] = useState<boolean>(() =>
    readSessionFlag(SESSION_KEYS.booted)
  );
  const [hasDraggedRoom, setHasDraggedRoom] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('projects');
  const [dockedSection, setDockedSection] = useState<SectionId | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(() => (canUse3d ? '3d' : 'flat'));

  const [activeBadgeIndex, setActiveBadgeIndex] = useState(0);
  const [flippedBadgeId, setFlippedBadgeId] = useState<string | null>(null);

  const { projects, workExperience, responsibilityExperience, profile } = usePortfolioData();
  const visitorCount = useVisitorCount();
  const { soundEnabled, enableWithSound, enterMuted, toggleSound, playClick } = useDeskAudio();

  const roomExperiences = useMemo<RoomExperienceItem[]>(() => {
    return [
      ...workExperience.map((e) => ({ ...e, category: 'work' as const })),
      ...responsibilityExperience.map((e) => ({ ...e, category: 'responsibility' as const })),
    ].slice(0, 5);
  }, [workExperience, responsibilityExperience]);

  const fallbackToFlat = useCallback(() => {
    setWebglReady(false);
    setDockedSection(null);
    setViewMode('flat');
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const nextSmall = isSmallViewport();
      setSmallViewport(nextSmall);
      if (nextSmall) {
        setDockedSection(null);
        setViewMode('flat');
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
        if (section === 'experience') {
          setFlippedBadgeId(null);
        }
      }
      playClick('soft');
    },
    [playClick, viewMode]
  );

  const handleBackToRoom = useCallback(() => {
    setDockedSection(null);
    setFlippedBadgeId(null);
    playClick('soft');
  }, [playClick]);

  const handleSelectBadge = useCallback(
    (index: number, id: string) => {
      playClick('soft');
      if (dockedSection !== 'experience') {
        setActiveSection('experience');
        setDockedSection('experience');
        setActiveBadgeIndex(index);
        setFlippedBadgeId(null);
        return;
      }

      if (activeBadgeIndex === index) {
        setFlippedBadgeId((prev) => (prev === id ? null : id));
      } else {
        setActiveBadgeIndex(index);
        setFlippedBadgeId(null);
      }
    },
    [activeBadgeIndex, dockedSection, playClick]
  );

  const stepBadge = useCallback(
    (delta: -1 | 1) => {
      if (roomExperiences.length === 0) return;
      playClick('soft');
      setFlippedBadgeId(null);
      setActiveBadgeIndex(
        (prev) => (prev + delta + roomExperiences.length) % roomExperiences.length
      );
    },
    [playClick, roomExperiences.length]
  );

  const flipActiveBadge = useCallback(() => {
    const active = roomExperiences[activeBadgeIndex];
    if (!active) return;
    playClick('soft');
    setFlippedBadgeId((prev) => (prev === active.id ? null : active.id));
  }, [activeBadgeIndex, playClick, roomExperiences]);

  const handleToggleViewMode = useCallback(() => {
    setViewMode((prev) => {
      if (prev === '3d') return 'flat';
      if (!canUse3d) return 'flat';
      setDockedSection(null);
      setFlippedBadgeId(null);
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
      } else if (
        viewMode === '3d' &&
        dockedSection === 'experience' &&
        event.key === 'ArrowLeft'
      ) {
        stepBadge(-1);
      } else if (
        viewMode === '3d' &&
        dockedSection === 'experience' &&
        event.key === 'ArrowRight'
      ) {
        stepBadge(1);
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
    stepBadge,
    toggleSound,
    viewMode,
  ]);

  // In 3D mode, Experience renders directly on the 3D wall pegboard rather than a 2D overlay!
  const showSectionPanel =
    viewMode === 'flat' || (dockedSection !== null && dockedSection !== 'experience');
  const visibleSection = viewMode === '3d' ? dockedSection ?? activeSection : activeSection;

  const badgeNav =
    viewMode === '3d' && dockedSection === 'experience'
      ? {
          current: activeBadgeIndex,
          total: roomExperiences.length,
          cvUrl: profile.cvUrl,
          onPrev: () => stepBadge(-1),
          onNext: () => stepBadge(1),
          onFlip: flipActiveBadge,
        }
      : null;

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
        <RoomErrorBoundary onFallbackToFlat={fallbackToFlat}>
          <Suspense
            fallback={
              <div className="fixed inset-0 z-0 flex items-center justify-center bg-dusk-inkDeep font-mono text-xs uppercase tracking-[0.16em] text-dusk-muted">
                initializing 3d desk...
              </div>
            }
          >
            <RoomScene
              dockedSection={dockedSection}
              experiences={roomExperiences}
              activeBadgeIndex={activeBadgeIndex}
              flippedBadgeId={flippedBadgeId}
              onSelectHotspot={handleSelectSection}
              onSelectBadge={handleSelectBadge}
              onUserDrag={() => setHasDraggedRoom(true)}
              onContextLost={fallbackToFlat}
            />
          </Suspense>
        </RoomErrorBoundary>
      )}

      <HudShell
        activeSection={viewMode === '3d' ? dockedSection : activeSection}
        onSelectSection={handleSelectSection}
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        profile={profile}
        canUse3d={canUse3d}
        showBackToRoom={viewMode === '3d' && dockedSection !== null}
        onBackToRoom={handleBackToRoom}
        showExploreHint={
          booted && viewMode === '3d' && dockedSection === null && !hasDraggedRoom
        }
        badgeNav={badgeNav}
        visitorCount={visitorCount}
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
              transition={{
                duration: 0.22,
                delay: viewMode === '3d' ? 0.22 : 0,
                ease: 'easeOut',
              }}
              className="pointer-events-auto relative z-10 flex w-full justify-center"
            >
              {visibleSection === 'projects' && (
                <ProjectsView
                  projects={projects}
                  profile={profile}
                  visitorCount={visitorCount}
                  onInteract={() => playClick('soft')}
                />
              )}
              {visibleSection === 'experience' && (
                <ExperienceView
                  workExperience={workExperience}
                  responsibilityExperience={responsibilityExperience}
                  cvUrl={profile.cvUrl}
                  onInteract={() => playClick('soft')}
                />
              )}
              {visibleSection === 'about' && (
                <AboutView profile={profile} onInteract={() => playClick('soft')} />
              )}
              {visibleSection === 'contact' && (
                <ContactView
                  profile={profile}
                  onNavigate={handleSelectSection}
                  onInteract={() => playClick('soft')}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </HudShell>
    </MotionConfig>
  );
}
