import { useLayoutEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { SectionId } from '../../types/portfolio';
import { CameraRig } from './CameraRig';
import { DeskObjects } from './DeskObjects';
import { DEFAULT_ROOM_CAMERA } from './hotspots';

interface RoomSceneProps {
  dockedSection: SectionId | null;
  onSelectHotspot: (section: SectionId) => void;
  onUserDrag?: () => void;
  onContextLost: () => void;
}

export default function RoomScene({
  dockedSection,
  onSelectHotspot,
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
          fov: 42,
          near: 0.1,
          far: 32,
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
        <fog attach="fog" args={['#181529', 6.5, 18]} />

        {/* Cool Twilight Hemisphere + Soft Fill */}
        <ambientLight intensity={0.28} color="#767eb8" />
        <hemisphereLight args={['#9ca6dc', '#261e36', 1.0]} />

        {/* Golden-Hour Dusk Window Key Light */}
        <directionalLight
          position={[-0.6, 2.25, -2.8]}
          intensity={2.2}
          color="#ffc9b0"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
          shadow-camera-near={0.5}
          shadow-camera-far={12}
          shadow-camera-left={-3.5}
          shadow-camera-right={3.5}
          shadow-camera-top={3}
          shadow-camera-bottom={-3}
        />

        {/* Warm Pink Desk Lamp Point Light */}
        <pointLight
          position={[-1.25, 0.55, -0.05]}
          intensity={2.6}
          distance={4.8}
          decay={2}
          color="#ffc68c"
        />

        {/* Subtle Sakura-Pink Robot CRT Face Glow */}
        <pointLight
          position={[-0.62, 0.6, -0.1]}
          intensity={0.95}
          distance={2.6}
          decay={2}
          color="#ff9ebb"
        />

        <DeskObjects
          dockedSection={dockedSection}
          onSelectHotspot={onSelectHotspot}
        />
        <CameraRig dockedSection={dockedSection} onUserDrag={onUserDrag} />
      </Canvas>
    </div>
  );
}
