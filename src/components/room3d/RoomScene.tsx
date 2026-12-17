import { useLayoutEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { SectionId } from '../../types/portfolio';
import { CameraRig } from './CameraRig';
import { DeskObjects, type RoomExperienceItem } from './DeskObjects';
import { DEFAULT_ROOM_CAMERA } from './hotspots';

interface RoomSceneProps {
  dockedSection: SectionId | null;
  experiences: RoomExperienceItem[];
  activeBadgeIndex: number;
  flippedBadgeId: string | null;
  onSelectHotspot: (section: SectionId) => void;
  onSelectBadge: (index: number, id: string) => void;
  onUserDrag?: () => void;
  onContextLost: () => void;
}

export default function RoomScene({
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
          position: DEFAULT_ROOM_CAMERA.position,
          fov: 32,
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

        {/* Cool Twilight Hemisphere + Soft Fill (matched to reference lighting rig) */}
        <ambientLight intensity={0.3} color="#6a6a9c" />
        <hemisphereLight args={['#9aa2c8', '#2a2338', 2.45]} />

        {/* Golden-Hour Dusk Sunbeam Streaming Through Window */}
        <directionalLight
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
          position={[4.06, 4.4, -2.5]}
          intensity={dockedSection === 'experience' ? 5.5 : 1.6}
          distance={7}
          decay={2}
          color="#e9e3ef"
        />

        <DeskObjects
          dockedSection={dockedSection}
          experiences={experiences}
          activeBadgeIndex={activeBadgeIndex}
          flippedBadgeId={flippedBadgeId}
          onSelectHotspot={onSelectHotspot}
          onSelectBadge={onSelectBadge}
        />
        <CameraRig
          dockedSection={dockedSection}
          activeBadgeIndex={activeBadgeIndex}
          badgeCount={Math.min(5, experiences.length)}
          onUserDrag={onUserDrag}
        />
      </Canvas>
    </div>
  );
}
