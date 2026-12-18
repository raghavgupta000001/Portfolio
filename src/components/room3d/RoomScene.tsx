import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CSS3DObject,
  CSS3DRenderer,
} from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import type { PortfolioProfile } from '../../data/profile';
import type { ProjectItem } from '../../data/projects';
import type { SectionId } from '../../types/portfolio';
import { AboutView } from '../about/AboutView';
import { ContactView } from '../contact/ContactView';
import { ProjectsView } from '../projects/ProjectsView';
import { CameraRig, type IntroStage } from './CameraRig';
import { DeskObjects, type RoomExperienceItem } from './DeskObjects';
import {
  DEFAULT_ROOM_CAMERA,
  INTRO_ROBOT_CAMERA,
  PHONE_POS,
  PHONE_ROT_Y,
} from './hotspots';

interface RoomSceneProps {
  introStage: IntroStage;
  dockedSection: SectionId | null;
  settledSection: SectionId | null;
  projects: ProjectItem[];
  profile: PortfolioProfile;
  visitorCount?: number | null;
  experiences: RoomExperienceItem[];
  activeBadgeIndex: number;
  flippedBadgeId: string | null;
  onSelectHotspot: (section: SectionId) => void;
  onSelectBadge: (index: number, id: string) => void;
  onDockSettledChange: (settled: SectionId | null) => void;
  onInteract?: () => void;
  onUserDrag?: () => void;
  onContextLost: () => void;
}

function RoomLightingRig({
  introStage,
  dockedSection,
}: {
  introStage: IntroStage;
  dockedSection: SectionId | null;
}) {
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const lampRef = useRef<THREE.PointLight | null>(null);
  const swellRef = useRef(introStage === 'settled' || introStage === 'hero' ? 1 : 0.25);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetSwell =
      introStage === 'waiting' ? 0.22 : introStage === 'pullout' ? 0.88 : 1;
    swellRef.current = THREE.MathUtils.damp(swellRef.current, targetSwell, 2.5, dt);
    const s = swellRef.current;

    if (ambientRef.current) ambientRef.current.intensity = 0.3 * s;
    if (hemiRef.current) hemiRef.current.intensity = 2.45 * s;
    if (sunRef.current) sunRef.current.intensity = 4.2 * s;
    if (lampRef.current) {
      const lampOn = introStage === 'waiting' ? 0.15 : 1;
      lampRef.current.intensity = THREE.MathUtils.damp(
        lampRef.current.intensity,
        18 * lampOn,
        6,
        dt
      );
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.3} color="#6a6a9c" />
      <hemisphereLight ref={hemiRef} args={['#9aa2c8', '#2a2338', 2.45]} />

      {/* Golden-Hour Dusk Sunbeam Streaming Through Window */}
      <directionalLight
        ref={sunRef}
        position={[-7.9, 7.7, -6.25]}
        intensity={4.2}
        color="#ffc9b0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.035}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      {/* Secondary Cool Fill */}
      <directionalLight position={[8, 6, 12]} intensity={0.4} color="#8a86c8" />

      {/* Desk Lamp Warm Incandescent Pool */}
      <pointLight
        ref={lampRef}
        position={[-1.92, 3.45, -0.75]}
        intensity={18}
        distance={9}
        decay={2}
        color="#ffc68c"
      />

      {/* Under-Shelf Warm Glow on Left Wall */}
      <pointLight
        position={[-5.6, 2.75, -0.3]}
        intensity={4.5}
        distance={6}
        decay={2}
        color="#ffb070"
      />

      {/* Monitor Soft Blue-White Glow onto Robot & Keyboard */}
      <pointLight
        position={[0.195, 2.45, -0.25]}
        intensity={2.2}
        distance={5}
        decay={2}
        color="#9fc0ff"
      />

      {/* Pegboard Reading Light */}
      <pointLight
        position={[4.85, 4.4, -2.5]}
        intensity={dockedSection === 'experience' ? 5.5 : 1.6}
        distance={7}
        decay={2}
        color="#e9e3ef"
      />
    </>
  );
}

interface CssScreenHosts {
  projects: HTMLDivElement;
  about: HTMLDivElement;
}

interface ProjectedRect {
  cx: number;
  cy: number;
  pw: number;
  ph: number;
}

const PHONE_QUAT = new THREE.Quaternion().setFromEuler(
  new THREE.Euler(0, PHONE_ROT_Y, 0)
);
const PHONE_ORIGIN = new THREE.Vector3(...PHONE_POS);
const PHONE_CORNERS = [
  new THREE.Vector3(-0.22, 0.025, -0.43),
  new THREE.Vector3(0.22, 0.025, -0.43),
  new THREE.Vector3(-0.22, 0.025, 0.43),
  new THREE.Vector3(0.22, 0.025, 0.43),
];

function projectPhoneScreenRect(
  camera: THREE.Camera,
  width: number,
  height: number
): ProjectedRect {
  camera.updateMatrixWorld();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const p = new THREE.Vector3();
  for (const corner of PHONE_CORNERS) {
    p.copy(corner).applyQuaternion(PHONE_QUAT).add(PHONE_ORIGIN).project(camera);
    const sx = (p.x * 0.5 + 0.5) * width;
    const sy = (-p.y * 0.5 + 0.5) * height;
    if (sx < minX) minX = sx;
    if (sx > maxX) maxX = sx;
    if (sy < minY) minY = sy;
    if (sy > maxY) maxY = sy;
  }

  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    pw: Math.max(1, maxX - minX),
    ph: Math.max(1, maxY - minY),
  };
}

function createScreenElement(width: number, height: number): HTMLDivElement {
  const el = document.createElement('div');
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
  el.style.overflow = 'hidden';
  el.style.pointerEvents = 'none';
  return el;
}

function Css3dBridge({
  containerRef,
  settledSection,
  onHostsReady,
  onContactRect,
}: {
  containerRef: MutableRefObject<HTMLDivElement | null>;
  settledSection: SectionId | null;
  onHostsReady: (hosts: CssScreenHosts) => void;
  onContactRect: (rect: ProjectedRect | null) => void;
}) {
  const { camera, size } = useThree();
  const rendererRef = useRef<CSS3DRenderer | null>(null);
  const objectsRef = useRef<{
    scene: THREE.Scene;
    projects: CSS3DObject;
    about: CSS3DObject;
  } | null>(null);
  const lastRectRef = useRef<ProjectedRect | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new CSS3DRenderer();
    renderer.setSize(size.width, size.height);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const cssScene = new THREE.Scene();

    // 01 Projects Monitor Screen: world center [0.195, 2.42, 0.554], rot [0, PI, 0], plane 2.0 x 1.12
    const projectsEl = createScreenElement(900, 504);
    const projectsObj = new CSS3DObject(projectsEl);
    projectsObj.position.set(0.195, 2.42, 0.554);
    projectsObj.rotation.set(0, Math.PI, 0);
    projectsObj.scale.set(2.0 / 900, 1.12 / 504, 1);
    projectsObj.visible = false;
    cssScene.add(projectsObj);

    // 03 About Robot CRT Screen: world center [0.195, 2.91, -1.156], rot [0, 0, 0], plane 0.9 x 0.7
    const aboutEl = createScreenElement(600, 466);
    const aboutObj = new CSS3DObject(aboutEl);
    aboutObj.position.set(0.195, 2.91, -1.156);
    aboutObj.rotation.set(0, 0, 0);
    aboutObj.scale.set(0.9 / 600, 0.7 / 466, 1);
    aboutObj.visible = false;
    cssScene.add(aboutObj);

    objectsRef.current = {
      scene: cssScene,
      projects: projectsObj,
      about: aboutObj,
    };

    onHostsReady({
      projects: projectsEl,
      about: aboutEl,
    });

    return () => {
      cssScene.remove(projectsObj, aboutObj);
      objectsRef.current = null;
      rendererRef.current = null;
      container.innerHTML = '';
    };
    // Run once on mount for the CSS3D host lifecycle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef]);

  useEffect(() => {
    rendererRef.current?.setSize(size.width, size.height);
  }, [size.width, size.height]);

  useEffect(() => {
    const objs = objectsRef.current;
    if (!objs) return;

    const pairs: Array<['projects' | 'about', CSS3DObject]> = [
      ['projects', objs.projects],
      ['about', objs.about],
    ];

    for (const [key, obj] of pairs) {
      const active = settledSection === key;
      obj.visible = active;
      obj.element.style.pointerEvents = active ? 'auto' : 'none';
    }

    if (settledSection !== 'contact') {
      lastRectRef.current = null;
      onContactRect(null);
    }
  }, [onContactRect, settledSection]);

  // Runs at default priority 0 AFTER CameraRig so camera matrix matches WebGL frame-for-frame
  useFrame(() => {
    const renderer = rendererRef.current;
    const objs = objectsRef.current;
    if (renderer && objs) {
      renderer.render(objs.scene, camera);
    }

    if (settledSection === 'contact') {
      const next = projectPhoneScreenRect(camera, size.width, size.height);
      const prev = lastRectRef.current;
      if (
        !prev ||
        Math.abs(prev.cx - next.cx) > 0.5 ||
        Math.abs(prev.cy - next.cy) > 0.5 ||
        Math.abs(prev.pw - next.pw) > 0.5 ||
        Math.abs(prev.ph - next.ph) > 0.5
      ) {
        lastRectRef.current = next;
        onContactRect(next);
      }
    }
  });

  return null;
}

export default function RoomScene({
  introStage,
  dockedSection,
  settledSection,
  projects,
  profile,
  visitorCount = null,
  experiences,
  activeBadgeIndex,
  flippedBadgeId,
  onSelectHotspot,
  onSelectBadge,
  onDockSettledChange,
  onInteract,
  onUserDrag,
  onContextLost,
}: RoomSceneProps) {
  const unmountingRef = useRef(false);
  const cssContainerRef = useRef<HTMLDivElement | null>(null);
  const webglHostRef = useRef<HTMLDivElement | null>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cssHosts, setCssHosts] = useState<CssScreenHosts | null>(null);
  const [contactRect, setContactRect] = useState<ProjectedRect | null>(null);

  const startPose = useMemo(
    () => (introStage === 'waiting' ? INTRO_ROBOT_CAMERA : DEFAULT_ROOM_CAMERA),
    // Initial mount camera pose only
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const startFov = startPose.fov ?? 32;

  useLayoutEffect(() => {
    unmountingRef.current = false;
    return () => {
      unmountingRef.current = true;
    };
  }, []);

  const cssInteractive =
    settledSection === 'projects' ||
    settledSection === 'about' ||
    settledSection === 'contact';

  // Ensure R3F's outer/inner wrapper divs and <canvas> all yield pointer events when a CSS3D screen is active
  useEffect(() => {
    const pe = cssInteractive ? 'none' : 'auto';
    let el: HTMLElement | null = webglCanvasRef.current;
    const stopAt = webglHostRef.current?.parentElement ?? null;
    while (el && el !== stopAt) {
      el.style.pointerEvents = pe;
      el = el.parentElement;
    }
  }, [cssInteractive]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-dusk-inkDeep">
      {/* Background CSS3D Layer (visible cleanly through WebGL NoBlending screen cutouts) */}
      <div
        ref={cssContainerRef}
        className="absolute inset-0"
        style={{
          zIndex: 0,
          pointerEvents: cssInteractive ? 'auto' : 'none',
        }}
      />

      {/* Foreground Transparent-Capable WebGL Room Layer */}
      <div
        ref={webglHostRef}
        className="absolute inset-0"
        style={{
          zIndex: 1,
          pointerEvents: cssInteractive ? 'none' : 'auto',
        }}
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          style={{
            pointerEvents: cssInteractive ? 'none' : 'auto',
          }}
          camera={{
            position: startPose.position,
            fov: startFov,
            near: 0.1,
            far: 180,
          }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
          onCreated={({ gl }) => {
            webglCanvasRef.current = gl.domElement;
            const pe = cssInteractive ? 'none' : 'auto';
            let el: HTMLElement | null = gl.domElement;
            const stopAt = webglHostRef.current?.parentElement ?? null;
            while (el && el !== stopAt) {
              el.style.pointerEvents = pe;
              el = el.parentElement;
            }
            gl.setClearColor('#0f1220', 1);
            gl.domElement.addEventListener('webglcontextlost', (event) => {
              event.preventDefault();
              if (!unmountingRef.current) {
                onContextLost();
              }
            });
          }}
        >
          <color attach="background" args={['#0f1220']} />
          <fog attach="fog" args={['#2b1e33', 24, 95]} />

          <RoomLightingRig introStage={introStage} dockedSection={dockedSection} />

          <DeskObjects
            dockedSection={dockedSection}
            settledSection={settledSection}
            experiences={experiences}
            activeBadgeIndex={activeBadgeIndex}
            flippedBadgeId={flippedBadgeId}
            onSelectHotspot={onSelectHotspot}
            onSelectBadge={onSelectBadge}
          />

          <CameraRig
            introStage={introStage}
            dockedSection={dockedSection}
            activeBadgeIndex={activeBadgeIndex}
            badgeCount={Math.min(5, experiences.length)}
            onDockSettledChange={onDockSettledChange}
            onUserDrag={onUserDrag}
          />

          <Css3dBridge
            containerRef={cssContainerRef}
            settledSection={settledSection}
            onHostsReady={setCssHosts}
            onContactRect={setContactRect}
          />
        </Canvas>
      </div>

      {/* Projected Screen-Space Phone Overlay (avoids Blink CSS3D m[15]<0 hit-test bug at -90° pitch) */}
      {settledSection === 'contact' && contactRect && (
        <div
          style={{
            position: 'absolute',
            left: contactRect.cx,
            top: contactRect.cy,
            width: 320,
            height: 625,
            transform: `translate(-50%, -50%) scale(${contactRect.pw / 320}, ${contactRect.ph / 625})`,
            transformOrigin: 'center center',
            zIndex: 0,
            pointerEvents: 'auto',
          }}
        >
          <ContactView
            profile={profile}
            embedded3d
            onNavigate={onSelectHotspot}
            onInteract={onInteract}
          />
        </div>
      )}

      {/* Live React Portals mounted directly into the 3D Monitor & Robot Head CSS3D planes */}
      {cssHosts &&
        createPortal(
          <ProjectsView
            projects={projects}
            profile={profile}
            visitorCount={visitorCount}
            is3dMonitor
            embedded3d
            onInteract={onInteract}
          />,
          cssHosts.projects
        )}
      {cssHosts &&
        createPortal(
          <AboutView profile={profile} embedded3d onInteract={onInteract} />,
          cssHosts.about
        )}
    </div>
  );
}
