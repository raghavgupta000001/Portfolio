import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AboutView } from './components/about/AboutView';
import { BootLoader } from './components/BootLoader';
import { ContactView } from './components/contact/ContactView';
import { ExperienceView } from './components/experience/ExperienceView';
import { HudShell } from './components/HudShell';
import { ProjectsView } from './components/projects/ProjectsView';
import type { IntroStage } from './components/room3d/CameraRig';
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
  const [introStage, setIntroStage] = useState<IntroStage>(() => {
    const alreadyBooted = readSessionFlag(SESSION_KEYS.booted);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (alreadyBooted || reduced || !canUse3d) {
      return 'settled';
    }
    return 'waiting';
  });
  const [crtWakeFlash, setCrtWakeFlash] = useState(false);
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

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (canUse3d && viewMode === '3d' && !reduced) {
        setCrtWakeFlash(true);
        setIntroStage('pullout');
      } else {
        setIntroStage('settled');
      }
    },
    [canUse3d, enableWithSound, enterMuted, viewMode]
  );

  useEffect(() => {
    if (!crtWakeFlash) return;
    const t = window.setTimeout(() => setCrtWakeFlash(false), 620);
    return () => window.clearTimeout(t);
  }, [crtWakeFlash]);

  useEffect(() => {
    if (introStage === 'pullout') {
      const t = window.setTimeout(() => setIntroStage('hero'), 2550);
      return () => window.clearTimeout(t);
    }
    if (introStage === 'hero') {
      const t = window.setTimeout(() => setIntroStage('settled'), 2450);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [introStage]);

  useEffect(() => {
    if (introStage !== 'hero') return;
    const skipHero = () => setIntroStage('settled');
    window.addEventListener('pointerdown', skipHero);
    window.addEventListener('keydown', skipHero);
    return () => {
      window.removeEventListener('pointerdown', skipHero);
      window.removeEventListener('keydown', skipHero);
    };
  }, [introStage]);

  const handleSelectSection = useCallback(
    (section: SectionId) => {
      if (introStage !== 'settled') {
        setIntroStage('settled');
      }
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
              introStage={introStage}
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

      {/* Brief horizontal pink CRT wake-up flash right on Robot CRT face before camera pullout */}
      <AnimatePresence>
        {crtWakeFlash && (
          <motion.div
            key="crt-wake-flash"
            initial={{ opacity: 0.95, scaleY: 0.018 }}
            animate={{ opacity: [0.95, 0.95, 0], scaleY: [0.018, 1, 1.05] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.56, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-40 origin-center bg-dusk-pink/80 mix-blend-screen"
          />
        )}
      </AnimatePresence>

      {/* Centered Hero Backdrop + Tagline (fades out cleanly while Name FLIP-flights to bottom-left) */}
      <AnimatePresence>
        {viewMode === '3d' && introStage === 'hero' && !dockedSection && (
          <motion.div
            key="intro-hero-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 48%, rgba(15, 18, 32, 0.84) 0%, rgba(15, 18, 32, 0.56) 55%, rgba(15, 18, 32, 0.34) 100%)',
            }}
          >
            <div className="crt-scanlines pointer-events-none fixed inset-0 opacity-60" aria-hidden="true" />
            <div className="h-[clamp(34px,5.8vw,96px)]" aria-hidden="true" />
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.55, delay: 0.45, ease: 'easeOut' }}
              className="relative z-10 mt-5 flex items-center gap-2 font-sans text-[clamp(17px,2vw,26px)] font-medium tracking-[-0.02em] text-dusk-inkText/95"
            >
              <span>Systems, tools &amp; AI that ship.</span>
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [1, 1, 0, 0] }}
                transition={{ duration: 1.0, repeat: Infinity, times: [0, 0.49, 0.5, 1] }}
                className="inline-block h-[1.05em] w-[0.52em] bg-dusk-pink"
              />
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shared layoutId Hero Name (outside AnimatePresence so FLIP handoff to HudShell bottom-left has zero ghosting) */}
      {viewMode === '3d' && introStage === 'hero' && !dockedSection && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center px-6 text-center">
          <motion.h1
            layoutId="hero-signature"
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="-mt-12 w-fit whitespace-nowrap font-sans text-[clamp(34px,5.8vw,96px)] font-bold uppercase leading-[0.9] tracking-[-0.035em] text-dusk-text"
            style={{
              textShadow:
                '-0.035em 0 rgba(95, 200, 224, 0.36), 0.035em 0 rgba(255, 111, 156, 0.42), 0 4px 30px rgba(15, 18, 32, 0.85)',
            }}
          >
            {profile.name.split('').map((ch, idx) => (
              <motion.span
                key={`${idx}-${ch}`}
                initial={{ y: '105%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: 0.68,
                  delay: 0.06 + idx * 0.026,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="inline-block"
              >
                {ch === ' ' ? '\u00A0' : ch}
              </motion.span>
            ))}
          </motion.h1>
        </div>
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
          booted &&
          introStage === 'settled' &&
          viewMode === '3d' &&
          dockedSection === null &&
          !hasDraggedRoom
        }
        showSignature={introStage === 'settled'}
        hideChrome={introStage === 'waiting' || introStage === 'pullout'}
        badgeNav={badgeNav}
        visitorCount={visitorCount}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      >
        <AnimatePresence mode="wait">
          {showSectionPanel && (
            <motion.div
              key={`${viewMode}-${visibleSection}`}
              initial={{
                opacity: 0,
                y: visibleSection === 'projects' && viewMode === '3d' ? 0 : 10,
                scale: visibleSection === 'projects' && viewMode === '3d' ? 0.93 : 1,
              }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: visibleSection === 'projects' && viewMode === '3d' ? 0.96 : 1 }}
              transition={{
                duration: visibleSection === 'projects' && viewMode === '3d' ? 0.38 : 0.24,
                delay:
                  viewMode === '3d'
                    ? visibleSection === 'projects'
                      ? 0.78
                      : 0.22
                    : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="pointer-events-auto relative z-10 flex w-full justify-center"
            >
              {visibleSection === 'projects' && (
                <ProjectsView
                  projects={projects}
                  profile={profile}
                  visitorCount={visitorCount}
                  is3dMonitor={viewMode === '3d'}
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
