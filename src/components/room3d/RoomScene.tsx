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
  onContextLost: () => void;
}

export default function RoomScene({
  dockedSection,
  onSelectHotspot,
  onContextLost,
}: RoomSceneProps) {
  const unmountingRef = useRef(false);

  useLayoutEffect(() => {
    unmountingRef.current = false;
    return () => {
      // R3F intentionally forces context loss on unmount; ignore that intentional teardown.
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
          toneMappingExposure: 1.12,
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
        <fog attach="fog" args={['#161528', 5.5, 16]} />

        {/* Cool Dusk Ambient + Twilight Hemisphere */}
        <ambientLight intensity={0.22} color="#6f78ad" />
        <hemisphereLight args={['#949ed6', '#261f36', 0.92]} />

        {/* Dusk Sunset Window Directional Key Light */}
        <directionalLight
          position={[-3.2, 2.35, 1.35]}
          intensity={1.85}
          color="#ffc9b0"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
          shadow-camera-near={0.5}
          shadow-camera-far={12}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={3}
          shadow-camera-bottom={-3}
        />

        {/* Warm Incandescent Desk Lamp Point Light */}
        <pointLight
          position={[0.98, 0.7, -0.24]}
          intensity={2.8}
          distance={5.2}
          decay={2}
          color="#ffc68c"
        />

        {/* Subtle Sakura-Pink Monitor CRT Fill */}
        <pointLight
          position={[0, 0.56, -0.05]}
          intensity={0.75}
          distance={2.8}
          decay={2}
          color="#ff9ebb"
        />

        <DeskObjects
          dockedSection={dockedSection}
          onSelectHotspot={onSelectHotspot}
        />
        <CameraRig dockedSection={dockedSection} />
      </Canvas>
    </div>
  );
}
