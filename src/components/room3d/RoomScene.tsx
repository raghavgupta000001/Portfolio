import { useLayoutEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SectionId } from '../../types/portfolio';
import { CameraRig, type IntroStage } from './CameraRig';
import { DeskObjects, type RoomExperienceItem } from './DeskObjects';
import { DEFAULT_ROOM_CAMERA, INTRO_ROBOT_CAMERA } from './hotspots';

interface RoomSceneProps {
  introStage: IntroStage;
  dockedSection: SectionId | null;
  experiences: RoomExperienceItem[];
  activeBadgeIndex: number;
  flippedBadgeId: string | null;
  onSelectHotspot: (section: SectionId) => void;
  onSelectBadge: (index: number, id: string) => void;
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

export default function RoomScene({
  introStage,
  dockedSection,
  experiences,
  activeBadgeIndex,
  flippedBadgeId,
  onSelectHotspot,
  onSelectBadge,
  onUserDrag,
  onContextLost,
}: RoomSceneProps) {
  const unmountingRef = useRef(false);
  const startPose =
    introStage === 'waiting' ? INTRO_ROBOT_CAMERA : DEFAULT_ROOM_CAMERA;
  const startFov = introStage === 'waiting' ? 38 : 32;

  useLayoutEffect(() => {
    unmountingRef.current = false;
    return () => {
      unmountingRef.current = true;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-dusk-inkDeep">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{
          position: startPose.position,
          fov: startFov,
          near: 0.1,
          far: 180,
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        onCreated={({ gl }) => {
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
          onUserDrag={onUserDrag}
        />
      </Canvas>
    </div>
  );
}
