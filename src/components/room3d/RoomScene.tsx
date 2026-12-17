import { Canvas } from '@react-three/fiber';
import { ArrowLeft, Move } from 'lucide-react';
import * as THREE from 'three';
import type { SectionId } from '../../types/portfolio';
import { CameraRig } from './CameraRig';
import { DeskObjects } from './DeskObjects';
import { DEFAULT_ROOM_CAMERA } from './hotspots';

interface RoomSceneProps {
  dockedSection: SectionId | null;
  onSelectHotspot: (section: SectionId) => void;
  onBackToRoom: () => void;
}

export default function RoomScene({
  dockedSection,
  onSelectHotspot,
  onBackToRoom,
}: RoomSceneProps) {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-dusk-inkDeep">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{
          position: DEFAULT_ROOM_CAMERA.position,
          fov: 42,
          near: 0.1,
          far: 40,
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
      >
        <color attach="background" args={['#0f1220']} />
        <fog attach="fog" args={['#141526', 6, 18]} />

        {/* Dusk Ambient + Directional Window Light + Warm Lamp Point Light */}
        <ambientLight intensity={0.45} color="#7b82b5" />
        <directionalLight
          position={[-3.2, 2.4, 1.4]}
          intensity={1.7}
          color="#ffc9b0"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={0.5}
          shadow-camera-far={12}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={3}
          shadow-camera-bottom={-3}
        />
        <pointLight
          position={[1.0, 0.7, -0.25]}
          intensity={2.6}
          distance={5.5}
          decay={2}
          color="#ffc68c"
        />

        <DeskObjects
          dockedSection={dockedSection}
          onSelectHotspot={onSelectHotspot}
        />
        <CameraRig dockedSection={dockedSection} />
      </Canvas>

      {/* Back to Room Control (visible when zoomed onto a hotspot) */}
      {dockedSection && (
        <button
          type="button"
          onClick={onBackToRoom}
          className="crt-hud fixed left-3 top-14 z-40 flex items-center gap-2 rounded-hud px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-dusk-text shadow-hud transition hover:border-dusk-pink/60 hover:text-dusk-pink sm:left-4 sm:top-16"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-dusk-pink" />
          <span>Back to the room</span>
        </button>
      )}

      {/* Room Explore Hint (visible when undocked) */}
      {!dockedSection && (
        <div className="crt-hud pointer-events-none fixed bottom-20 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-hud px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-dusk-muted shadow-hud">
          <Move className="h-3 w-3 text-dusk-pink" />
          <span>Drag to look around · Click glowing markers</span>
        </div>
      )}
    </div>
  );
}

