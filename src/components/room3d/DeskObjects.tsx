import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SectionId } from '../../types/portfolio';
import {
  createDuskWindowTexture,
  createNotebookTexture,
  createPhoneTexture,
  createPrimaryMonitorTexture,
  createSecondaryMonitorTexture,
} from './canvasTextures';
import { ROOM_HOTSPOTS, type RoomHotspot } from './hotspots';

interface DeskObjectsProps {
  dockedSection: SectionId | null;
  onSelectHotspot: (section: SectionId) => void;
}

function HotspotMarker({
  hotspot,
  active,
  onSelect,
}: {
  hotspot: RoomHotspot;
  active: boolean;
  onSelect: (section: SectionId) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    meshRef.current.rotation.y = t * 1.1;
    meshRef.current.position.y = hotspot.markerPos[1] + Math.sin(t * 2.2) * 0.025;
  });

  if (active) return null;

  return (
    <group>
      <mesh
        ref={meshRef}
        position={hotspot.markerPos}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(hotspot.section);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <octahedronGeometry args={[0.055, 0]} />
        <meshStandardMaterial
          color={hovered ? '#ffb3cb' : '#ff9ebb'}
          emissive="#ff9ebb"
          emissiveIntensity={hovered ? 2.2 : 1.3}
          roughness={0.2}
        />
      </mesh>

      {hovered && (
        <Html
          position={[hotspot.markerPos[0], hotspot.markerPos[1] + 0.14, hotspot.markerPos[2]]}
          center
          distanceFactor={4.2}
        >
          <div className="crt-hud pointer-events-none whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-dusk-text shadow-hud">
            <span className="mr-1.5 text-dusk-pink">{hotspot.index}</span>
            {hotspot.label}
          </div>
        </Html>
      )}
    </group>
  );
}

export function DeskObjects({ dockedSection, onSelectHotspot }: DeskObjectsProps) {
  const textures = useMemo(() => {
    return {
      primary: createPrimaryMonitorTexture(),
      secondary: createSecondaryMonitorTexture(),
      notebook: createNotebookTexture(),
      phone: createPhoneTexture(),
      window: createDuskWindowTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  const keycapRows = useMemo(() => {
    const positions: Array<[number, number, number]> = [];
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 12; col += 1) {
        positions.push([-0.22 + col * 0.04, 0.068, 0.16 + row * 0.036]);
      }
    }
    return positions;
  }, []);

  return (
    <group>
      {/* Room Floor & Charcoal Walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.78, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#151724" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 1.4, -1.35]} receiveShadow>
        <planeGeometry args={[12, 5.2]} />
        <meshStandardMaterial color="#1d2030" roughness={0.88} />
      </mesh>

      {/* Left Wall with Dusk Window */}
      <mesh position={[-2.6, 1.4, 0.4]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 5.2]} />
        <meshStandardMaterial color="#191c2b" roughness={0.9} />
      </mesh>

      {/* Dusk Window Frame & Sky Pane on Left Wall */}
      <group position={[-2.56, 1.15, -0.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.66, 1.38, 0.06]} />
          <meshStandardMaterial color="#11131e" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[1.5, 1.22]} />
          <meshBasicMaterial map={textures.window} />
        </mesh>
        {/* Window Cross Muntins */}
        <mesh position={[0, 0, 0.042]}>
          <boxGeometry args={[0.03, 1.22, 0.02]} />
          <meshStandardMaterial color="#141622" />
        </mesh>
        <mesh position={[0, 0.08, 0.042]}>
          <boxGeometry args={[1.5, 0.03, 0.02]} />
          <meshStandardMaterial color="#141622" />
        </mesh>
      </group>

      {/* Back Wall Shelf */}
      <group position={[0.1, 1.48, -1.16]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.85, 0.05, 0.28]} />
          <meshStandardMaterial color="#272434" roughness={0.75} />
        </mesh>
        {/* Decorative Mini Books on Shelf */}
        <mesh position={[-0.65, 0.14, 0]} castShadow>
          <boxGeometry args={[0.07, 0.22, 0.16]} />
          <meshStandardMaterial color="#ff9ebb" roughness={0.7} />
        </mesh>
        <mesh position={[-0.56, 0.12, 0]} castShadow>
          <boxGeometry args={[0.06, 0.18, 0.15]} />
          <meshStandardMaterial color="#8fd3c1" roughness={0.7} />
        </mesh>
        <mesh position={[-0.48, 0.15, 0]} castShadow>
          <boxGeometry args={[0.07, 0.24, 0.16]} />
          <meshStandardMaterial color="#f0a35e" roughness={0.7} />
        </mesh>
        {/* Warm shelf string-light bulbs */}
        {[-0.75, -0.38, 0, 0.38, 0.75].map((bx, idx) => (
          <mesh key={idx} position={[bx, -0.05, 0.12]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial
              color="#ffcf96"
              emissive="#ffae52"
              emissiveIntensity={2.1}
            />
          </mesh>
        ))}
      </group>

      {/* Developer Desk Tabletop & Legs */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.3, 0.08, 1.48]} />
        <meshStandardMaterial color="#262130" roughness={0.78} metalness={0.08} />
      </mesh>
      {/* Under-desk Warm LED Strip */}
      <mesh position={[0, -0.045, -0.68]}>
        <boxGeometry args={[2.9, 0.02, 0.02]} />
        <meshStandardMaterial color="#ffb870" emissive="#ffb870" emissiveIntensity={1.6} />
      </mesh>
      {/* Desk Steel Legs */}
      {[
        [-1.48, -0.41, -0.58],
        [-1.48, -0.41, 0.58],
        [1.48, -0.41, -0.58],
        [1.48, -0.41, 0.58],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <boxGeometry args={[0.06, 0.74, 0.06]} />
          <meshStandardMaterial color="#12141e" roughness={0.6} metalness={0.4} />
        </mesh>
      ))}

      {/* Dark Felt Desk Mat */}
      <mesh position={[-0.04, 0.044, 0.12]} receiveShadow>
        <boxGeometry args={[1.65, 0.008, 0.76]} />
        <meshStandardMaterial color="#161925" roughness={0.95} />
      </mesh>

      {/* 01 PROJECTS: Primary Monitor + Secondary Vertical Monitor */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('projects');
        }}
      >
        {/* Primary Monitor Stand */}
        <mesh position={[0, 0.25, -0.46]} castShadow>
          <boxGeometry args={[0.08, 0.44, 0.06]} />
          <meshStandardMaterial color="#161822" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.05, -0.42]} receiveShadow>
          <boxGeometry args={[0.42, 0.02, 0.24]} />
          <meshStandardMaterial color="#1b1e2c" metalness={0.4} roughness={0.4} />
        </mesh>

        {/* Primary Bezel & Glowing Screen */}
        <mesh position={[0, 0.56, -0.38]} castShadow>
          <boxGeometry args={[1.34, 0.78, 0.045]} />
          <meshStandardMaterial color="#141620" roughness={0.5} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.56, -0.354]}>
          <planeGeometry args={[1.26, 0.7]} />
          <meshStandardMaterial
            map={textures.primary}
            emissive="#ffffff"
            emissiveMap={textures.primary}
            emissiveIntensity={0.85}
            roughness={0.35}
          />
        </mesh>

        {/* Secondary Angled Monitor */}
        <group position={[-0.98, 0.54, -0.22]} rotation={[0, 0.36, 0]}>
          <mesh position={[0, -0.28, -0.06]} castShadow>
            <boxGeometry args={[0.07, 0.42, 0.05]} />
            <meshStandardMaterial color="#161822" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.56, 0.76, 0.04]} />
            <meshStandardMaterial color="#141620" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.023]}>
            <planeGeometry args={[0.5, 0.7]} />
            <meshStandardMaterial
              map={textures.secondary}
              emissive="#ffffff"
              emissiveMap={textures.secondary}
              emissiveIntensity={0.75}
              roughness={0.35}
            />
          </mesh>
        </group>
      </group>

      {/* Mechanical Keyboard & Wireless Mouse */}
      <group>
        <mesh position={[0, 0.056, 0.215]} castShadow receiveShadow>
          <boxGeometry args={[0.54, 0.022, 0.2]} />
          <meshStandardMaterial color="#232638" roughness={0.55} />
        </mesh>
        {/* Subtle pink underglow strip */}
        <mesh position={[0, 0.047, 0.215]}>
          <boxGeometry args={[0.52, 0.006, 0.19]} />
          <meshStandardMaterial color="#ff9ebb" emissive="#ff9ebb" emissiveIntensity={1.1} />
        </mesh>
        {keycapRows.map(([kx, ky, kz], idx) => (
          <mesh key={idx} position={[kx, ky, kz]} castShadow>
            <boxGeometry args={[0.032, 0.012, 0.028]} />
            <meshStandardMaterial
              color={idx === 0 || idx === 47 ? '#ff9ebb' : '#35384d'}
              roughness={0.65}
            />
          </mesh>
        ))}

        {/* Mouse */}
        <mesh position={[0.46, 0.058, 0.22]} castShadow>
          <boxGeometry args={[0.09, 0.028, 0.14]} />
          <meshStandardMaterial color="#26293a" roughness={0.5} />
        </mesh>
      </group>

      {/* 02 EXPERIENCE: Notebook & Pen */}
      <group
        position={[-0.88, 0.055, 0.28]}
        rotation={[0, -0.18, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('experience');
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.026, 0.38]} />
          <meshStandardMaterial color="#222536" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.26, 0.34]} />
          <meshStandardMaterial map={textures.notebook} roughness={0.9} />
        </mesh>
        {/* Pink bookmark ribbon */}
        <mesh position={[0.08, 0.018, 0.2]}>
          <boxGeometry args={[0.018, 0.004, 0.1]} />
          <meshStandardMaterial color="#ff9ebb" />
        </mesh>
        {/* Pen */}
        <mesh position={[0.2, 0.014, 0]} rotation={[Math.PI / 2, 0, 0.12]} castShadow>
          <cylinderGeometry args={[0.008, 0.008, 0.26, 8]} />
          <meshStandardMaterial color="#f0a35e" metalness={0.4} roughness={0.4} />
        </mesh>
      </group>

      {/* 03 ABOUT: Warm Desk Lamp & Sakura CRT Desk Buddy */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('about');
        }}
      >
        {/* Articulated Desk Lamp */}
        <group position={[1.22, 0.04, -0.36]}>
          <mesh position={[0, 0.015, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.14, 0.03, 16]} />
            <meshStandardMaterial color="#262838" metalness={0.3} roughness={0.6} />
          </mesh>
          <mesh position={[0.02, 0.26, 0]} rotation={[0, 0, -0.15]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.48, 8]} />
            <meshStandardMaterial color="#f0a35e" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[-0.08, 0.56, 0.04]} rotation={[0, 0, 0.48]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.34, 8]} />
            <meshStandardMaterial color="#f0a35e" metalness={0.5} roughness={0.35} />
          </mesh>
          {/* Lamp Shade */}
          <mesh position={[-0.22, 0.62, 0.08]} rotation={[0, 0, 0.55]} castShadow>
            <coneGeometry args={[0.14, 0.18, 16, 1, true]} />
            <meshStandardMaterial
              color="#ff9ebb"
              side={THREE.DoubleSide}
              roughness={0.45}
            />
          </mesh>
          {/* Glowing Bulb */}
          <mesh position={[-0.2, 0.56, 0.08]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial
              color="#ffd6a5"
              emissive="#ffc68c"
              emissiveIntensity={2.8}
            />
          </mesh>
        </group>

        {/* Mini CRT Desk Figure */}
        <group position={[0.92, 0.16, -0.08]} rotation={[0, -0.35, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.22, 0.2]} />
            <meshStandardMaterial color="#2a2d3f" roughness={0.6} />
          </mesh>
          {/* Glowing Pink CRT Face */}
          <mesh position={[0, 0.01, 0.103]}>
            <planeGeometry args={[0.18, 0.14]} />
            <meshStandardMaterial
              color="#ff9ebb"
              emissive="#ff9ebb"
              emissiveIntensity={1.1}
            />
          </mesh>
          {/* Cute pixel eyes */}
          <mesh position={[-0.04, 0.02, 0.106]}>
            <boxGeometry args={[0.024, 0.032, 0.004]} />
            <meshBasicMaterial color="#17121c" />
          </mesh>
          <mesh position={[0.04, 0.02, 0.106]}>
            <boxGeometry args={[0.024, 0.032, 0.004]} />
            <meshBasicMaterial color="#17121c" />
          </mesh>
        </group>
      </group>

      {/* 04 CONTACT: Angled Smartphone Dock & Sticky Note */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('contact');
        }}
      >
        <group position={[0.84, 0.12, 0.36]} rotation={[-0.45, -0.32, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.13, 0.24, 0.016]} />
            <meshStandardMaterial color="#12131c" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.009]}>
            <planeGeometry args={[0.114, 0.22]} />
            <meshStandardMaterial
              map={textures.phone}
              emissive="#ffffff"
              emissiveMap={textures.phone}
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>

        {/* Sticky Note */}
        <mesh position={[0.56, 0.046, 0.42]} rotation={[-Math.PI / 2, 0, 0.22]}>
          <planeGeometry args={[0.13, 0.13]} />
          <meshStandardMaterial color="#f0a35e" roughness={0.85} />
        </mesh>
      </group>

      {/* Ceramic Coffee Mug */}
      <group position={[-0.58, 0.11, -0.14]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.06, 0.052, 0.13, 16]} />
          <meshStandardMaterial color="#e9e3ef" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.05, 16]} />
          <meshStandardMaterial color="#2a1a17" roughness={0.25} />
        </mesh>
        <mesh position={[0.062, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.032, 0.009, 8, 14, Math.PI]} />
          <meshStandardMaterial color="#e9e3ef" roughness={0.45} />
        </mesh>
      </group>

      {/* Low-Poly Swivel Chair */}
      <group position={[-0.22, -0.4, 0.98]} rotation={[0, 0.35, 0]}>
        {/* Seat */}
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.08, 0.5]} />
          <meshStandardMaterial color="#1f2232" roughness={0.85} />
        </mesh>
        {/* Backrest */}
        <mesh position={[0, 0.48, 0.22]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.48, 0.62, 0.07]} />
          <meshStandardMaterial color="#1f2232" roughness={0.85} />
        </mesh>
        {/* Center Stem */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.38, 10]} />
          <meshStandardMaterial color="#11131b" metalness={0.5} />
        </mesh>
        {/* Base Hub */}
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.28, 0.3, 0.04, 5]} />
          <meshStandardMaterial color="#141622" metalness={0.4} />
        </mesh>
      </group>

      {/* Interactive Hotspot Diamonds */}
      {ROOM_HOTSPOTS.map((hotspot) => (
        <HotspotMarker
          key={hotspot.section}
          hotspot={hotspot}
          active={dockedSection === hotspot.section}
          onSelect={onSelectHotspot}
        />
      ))}
    </group>
  );
}

