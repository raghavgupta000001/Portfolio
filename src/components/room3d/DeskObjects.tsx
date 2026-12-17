import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExperienceEntry } from '../../data/experience';
import type { SectionId } from '../../types/portfolio';
import {
  createBadgeBackTexture,
  createBadgeTexture,
  createDuskWindowTexture,
  createMonitorBackTexture,
  createPegboardTexture,
  createPhoneTexture,
  createPosterTexture,
  createPrimaryMonitorTexture,
  createRobotBinaryFaceTexture,
} from './canvasTextures';
import {
  getPegboardBadgeLocalX,
  PEGBOARD_POS,
  ROOM_HOTSPOTS,
  type RoomHotspot,
} from './hotspots';

export interface RoomExperienceItem extends ExperienceEntry {
  category: 'work' | 'responsibility';
}

interface DeskObjectsProps {
  dockedSection: SectionId | null;
  experiences: RoomExperienceItem[];
  activeBadgeIndex: number;
  flippedBadgeId: string | null;
  onSelectHotspot: (section: SectionId) => void;
  onSelectBadge: (index: number, id: string) => void;
}

const BADGE_PALETTE = [
  { header: '#b91c1c', strap: '#dc2626' },
  { header: '#0f766e', strap: '#0d9488' },
  { header: '#18181b', strap: '#f0a35e' },
  { header: '#1d4ed8', strap: '#2563eb' },
  { header: '#6d28d9', strap: '#7c3aed' },
];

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
    meshRef.current.position.y = hotspot.markerPos[1] + Math.sin(t * 2.2) * 0.02;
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
        <octahedronGeometry args={[0.036, 0]} />
        <meshStandardMaterial
          color={hovered ? '#ffb3cb' : '#ff9ebb'}
          emissive="#ff9ebb"
          emissiveIntensity={hovered ? 2.2 : 1.35}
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

function PegboardBadge3D({
  entry,
  index,
  total,
  isFocused,
  isFlipped,
  dockedExperience,
  onSelect,
}: {
  entry: RoomExperienceItem;
  index: number;
  total: number;
  isFocused: boolean;
  isFlipped: boolean;
  dockedExperience: boolean;
  onSelect: () => void;
}) {
  const palette = BADGE_PALETTE[index % BADGE_PALETTE.length];
  const localX = getPegboardBadgeLocalX(index, total);
  const cardGroupRef = useRef<THREE.Group | null>(null);
  const [hovered, setHovered] = useState(false);

  const { frontTex, backTex } = useMemo(() => {
    return {
      frontTex: createBadgeTexture(
        palette.header,
        entry.org,
        entry.role,
        entry.period,
        entry.category
      ),
      backTex: createBadgeBackTexture(
        palette.header,
        entry.org,
        entry.role,
        entry.period,
        entry.highlights
      ),
    };
  }, [palette.header, entry.org, entry.role, entry.period, entry.category, entry.highlights]);

  useEffect(() => {
    return () => {
      frontTex.dispose();
      backTex.dispose();
    };
  }, [frontTex, backTex]);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }, delta) => {
    const grp = cardGroupRef.current;
    if (!grp) return;

    const dt = Math.min(delta, 0.05);
    const targetRotY = isFlipped ? Math.PI : 0;
    const targetZ = dockedExperience && isFocused ? 0.085 : 0.038;
    const targetScale = dockedExperience && isFocused ? 1.07 : 1;
    const idleTiltZ = dockedExperience
      ? 0
      : Math.sin(clock.getElapsedTime() * 1.3 + index * 1.4) * 0.018;

    grp.rotation.y = THREE.MathUtils.damp(grp.rotation.y, targetRotY, 8, dt);
    grp.rotation.z = THREE.MathUtils.damp(grp.rotation.z, idleTiltZ, 6, dt);
    grp.position.z = THREE.MathUtils.damp(grp.position.z, targetZ, 8, dt);
    const s = THREE.MathUtils.damp(grp.scale.x, targetScale, 8, dt);
    grp.scale.setScalar(s);
  });

  return (
    <group position={[localX, -0.06, 0]}>
      {/* Colored Fabric Lanyard Strap + Metal Clip */}
      <mesh position={[0, 0.23, 0.025]}>
        <boxGeometry args={[0.026, 0.34, 0.008]} />
        <meshStandardMaterial color={palette.strap} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.145, 0.03]}>
        <boxGeometry args={[0.044, 0.026, 0.014]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Flippable 3D ID Card */}
      <group
        ref={cardGroupRef}
        position={[0, -0.04, 0.038]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.29, 0.01]} />
          <meshStandardMaterial color="#1b1f33" roughness={0.5} />
        </mesh>
        {/* Front Face */}
        <mesh position={[0, 0, 0.006]}>
          <planeGeometry args={[0.214, 0.284]} />
          <meshStandardMaterial
            map={frontTex}
            roughness={0.45}
            emissive="#ffffff"
            emissiveMap={frontTex}
            emissiveIntensity={dockedExperience && isFocused ? 0.14 : 0.05}
          />
        </mesh>
        {/* Back Face */}
        <mesh position={[0, 0, -0.006]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.214, 0.284]} />
          <meshStandardMaterial
            map={backTex}
            roughness={0.45}
            emissive="#ffffff"
            emissiveMap={backTex}
            emissiveIntensity={0.22}
          />
        </mesh>
      </group>
    </group>
  );
}

export function DeskObjects({
  dockedSection,
  experiences,
  activeBadgeIndex,
  flippedBadgeId,
  onSelectHotspot,
  onSelectBadge,
}: DeskObjectsProps) {
  const textures = useMemo(() => {
    return {
      monitorBack: createMonitorBackTexture(),
      monitorFront: createPrimaryMonitorTexture(),
      robotFace: createRobotBinaryFaceTexture(),
      window: createDuskWindowTexture(),
      pegboard: createPegboardTexture(),
      posterMountain: createPosterTexture('mountain'),
      posterSunset: createPosterTexture('sunset'),
      phone: createPhoneTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  const badgeEntries = experiences.slice(0, 5);

  return (
    <group>
      {/* Floor + Bordered Studio Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.78, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#181924" roughness={0.88} metalness={0.05} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.35, -0.775, 0.25]} receiveShadow>
        <planeGeometry args={[3.35, 2.35]} />
        <meshStandardMaterial color="#6e666a" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.35, -0.772, 0.25]} receiveShadow>
        <planeGeometry args={[3.15, 2.15]} />
        <meshStandardMaterial color="#837b7e" roughness={0.95} />
      </mesh>

      {/* Back & Left Matte Charcoal Paneled Walls */}
      <mesh position={[0.2, 1.4, -1.6]} receiveShadow>
        <planeGeometry args={[10, 5.2]} />
        <meshStandardMaterial color="#1e202d" roughness={0.88} />
      </mesh>
      <mesh position={[-2.5, 1.4, 0.4]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 5.2]} />
        <meshStandardMaterial color="#1a1c28" roughness={0.9} />
      </mesh>

      {/* Subtle Wall Panel Grid Seams on Back Wall */}
      {[-1.5, -0.35, 0.78, 1.95].map((sx) => (
        <mesh key={sx} position={[sx, 1.4, -1.592]}>
          <boxGeometry args={[0.014, 4.8, 0.008]} />
          <meshStandardMaterial color="#12141e" />
        </mesh>
      ))}

      {/* Large Wide Dusk City Window on Back Wall */}
      <group position={[-0.42, 1.05, -1.56]}>
        <mesh>
          <boxGeometry args={[2.16, 1.38, 0.06]} />
          <meshStandardMaterial color="#11131e" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[2.02, 1.24]} />
          <meshBasicMaterial map={textures.window} />
        </mesh>
        <mesh position={[0, 0, 0.044]}>
          <boxGeometry args={[0.035, 1.24, 0.02]} />
          <meshStandardMaterial color="#141622" />
        </mesh>
        <mesh position={[0, 0.14, 0.044]}>
          <boxGeometry args={[2.02, 0.03, 0.02]} />
          <meshStandardMaterial color="#141622" />
        </mesh>
      </group>

      {/* Left Wall Framed Posters & Floating Shelf */}
      <group position={[-2.46, 1.62, -0.68]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.48, 0.48, 0.03]} />
          <meshStandardMaterial color="#11131c" />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.4, 0.4]} />
          <meshBasicMaterial map={textures.posterMountain} />
        </mesh>
      </group>
      <group position={[-2.46, 1.62, -0.05]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.48, 0.48, 0.03]} />
          <meshStandardMaterial color="#11131c" />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.4, 0.4]} />
          <meshBasicMaterial map={textures.posterSunset} />
        </mesh>
      </group>

      {/* Left Wall Shelf + Books + Warm Under-Shelf Glow */}
      <group position={[-2.28, 0.94, -0.45]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.045, 1.45]} />
          <meshStandardMaterial color="#272434" roughness={0.75} />
        </mesh>
        <mesh position={[0.14, -0.025, 0]}>
          <boxGeometry args={[0.02, 0.015, 1.38]} />
          <meshStandardMaterial color="#ffb870" emissive="#ffb870" emissiveIntensity={2.0} />
        </mesh>
        {[
          { z: -0.42, h: 0.24, c: '#ff9ebb' },
          { z: -0.33, h: 0.21, c: '#8fd3c1' },
          { z: -0.25, h: 0.26, c: '#f0a35e' },
          { z: -0.16, h: 0.22, c: '#60a5fa' },
        ].map((book, idx) => (
          <mesh key={idx} position={[0, book.h / 2 + 0.022, book.z]} castShadow>
            <boxGeometry args={[0.18, book.h, 0.065]} />
            <meshStandardMaterial color={book.c} roughness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 0.08, 0.1]} castShadow>
          <cylinderGeometry args={[0.055, 0.045, 0.1, 10]} />
          <meshStandardMaterial color="#e9e3ef" />
        </mesh>
        <mesh position={[0, 0.15, 0.1]} castShadow>
          <dodecahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial color="#4ade80" roughness={0.8} />
        </mesh>
      </group>

      {/* Left Floor Pink Beanbag & Sleeping White Cat */}
      <group position={[-1.92, -0.58, 0.3]}>
        <mesh scale={[1.15, 0.56, 1.15]} castShadow receiveShadow>
          <sphereGeometry args={[0.36, 18, 14]} />
          <meshStandardMaterial color="#d87f97" roughness={0.88} />
        </mesh>
        <group position={[0.02, 0.2, 0.02]}>
          <mesh scale={[1.2, 0.72, 0.9]} castShadow>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color="#ede9ef" roughness={0.8} />
          </mesh>
          <mesh position={[0.1, 0.03, 0.04]} castShadow>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#ede9ef" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* Rounded Studio Desk Base with Warm Amber Perimeter LED Strip */}
      <group position={[-0.65, 0, 0.22]}>
        <mesh position={[0, -0.39, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.72, 1.02]} />
          <meshStandardMaterial color="#212230" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.12, 0.075, 1.14]} />
          <meshStandardMaterial color="#181924" roughness={0.45} metalness={0.18} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[2.135, 0.018, 1.155]} />
          <meshStandardMaterial
            color="#ffb870"
            emissive="#ffb870"
            emissiveIntensity={1.65}
          />
        </mesh>
        <mesh position={[0, 0.041, -0.02]} receiveShadow>
          <boxGeometry args={[1.18, 0.006, 0.62]} />
          <meshStandardMaterial color="#12131c" roughness={0.95} />
        </mesh>
      </group>

      {/* 01 PROJECTS: Straight Monitor in Front of Robot (Screen faces Robot -z, Back faces +z) */}
      <group
        position={[-0.65, 0.34, 0.24]}
        rotation={[0, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('projects');
        }}
      >
        <mesh position={[0, -0.26, 0]} castShadow>
          <boxGeometry args={[0.08, 0.14, 0.06]} />
          <meshStandardMaterial color="#151722" metalness={0.5} />
        </mesh>
        <mesh position={[0, -0.295, 0]} receiveShadow>
          <boxGeometry args={[0.34, 0.02, 0.18]} />
          <meshStandardMaterial color="#191b28" metalness={0.4} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[0.94, 0.54, 0.04]} />
          <meshStandardMaterial color="#131520" roughness={0.5} metalness={0.25} />
        </mesh>
        {/* Back Panel Facing Viewer ("PROJECTS") */}
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[0.88, 0.48]} />
          <meshStandardMaterial
            map={textures.monitorBack}
            emissive="#ffffff"
            emissiveMap={textures.monitorBack}
            emissiveIntensity={0.75}
          />
        </mesh>
        {/* Front Glowing Hyprland Screen Facing Robot (-z) */}
        <mesh position={[0, 0, -0.022]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.88, 0.48]} />
          <meshStandardMaterial
            map={textures.monitorFront}
            emissive="#ffffff"
            emissiveMap={textures.monitorFront}
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {/* Mechanical Keyboard & Mouse (between Robot and Monitor) */}
      <group position={[-0.65, 0.055, -0.02]} rotation={[0, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.02, 0.16]} />
          <meshStandardMaterial color="#272a3c" roughness={0.55} />
        </mesh>
        <mesh position={[0.3, 0.004, 0]} castShadow>
          <boxGeometry args={[0.075, 0.024, 0.11]} />
          <meshStandardMaterial color="#2c3042" roughness={0.5} />
        </mesh>
      </group>

      {/* 03 ABOUT: Robot Seated Behind Desk Facing Monitor with B&W 0/1 Binary Portrait Face */}
      <group
        position={[-0.65, 0.42, -0.34]}
        rotation={[0, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('about');
        }}
      >
        <mesh position={[0, -0.2, 0]} castShadow>
          <boxGeometry args={[0.28, 0.34, 0.2]} />
          <meshStandardMaterial color="#dcd9e2" roughness={0.55} />
        </mesh>
        {[-0.19, 0.19].map((ax, i) => (
          <mesh key={i} position={[ax, -0.2, 0.11]} rotation={[0.45, 0, 0]} castShadow>
            <boxGeometry args={[0.075, 0.08, 0.26]} />
            <meshStandardMaterial color="#2a2d3d" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.26, 0]} castShadow>
          <boxGeometry args={[0.46, 0.36, 0.26]} />
          <meshStandardMaterial color="#222536" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.26, 0.133]}>
          <planeGeometry args={[0.39, 0.28]} />
          <meshStandardMaterial
            map={textures.robotFace}
            emissive="#ffffff"
            emissiveMap={textures.robotFace}
            emissiveIntensity={0.95}
          />
        </mesh>
        {[-0.12, 0.12].map((ax, idx) => (
          <mesh key={idx} position={[ax, 0.5, 0]} rotation={[0, 0, idx === 0 ? 0.15 : -0.15]}>
            <cylinderGeometry args={[0.008, 0.008, 0.14, 8]} />
            <meshStandardMaterial color="#2a2d3d" metalness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Pink Articulated Desk Lamp (clear of monitor edge) */}
      <group position={[-1.58, 0.04, -0.16]}>
        <mesh position={[0, 0.015, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.1, 0.028, 14]} />
          <meshStandardMaterial color="#242636" />
        </mesh>
        <mesh position={[0.01, 0.24, 0.02]} rotation={[0, 0, -0.08]} castShadow>
          <cylinderGeometry args={[0.014, 0.014, 0.46, 8]} />
          <meshStandardMaterial color="#1d1f2c" metalness={0.5} />
        </mesh>
        <mesh position={[0.05, 0.48, 0.05]} rotation={[0, 0, 0.48]} castShadow>
          <coneGeometry args={[0.12, 0.16, 16, 1, true]} />
          <meshStandardMaterial color="#d96b96" side={THREE.DoubleSide} roughness={0.45} />
        </mesh>
        <mesh position={[0.04, 0.42, 0.05]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color="#ffd6a5" emissive="#ffc68c" emissiveIntensity={2.8} />
        </mesh>
      </group>

      {/* Sticky Note, Notebook & Mug */}
      <mesh position={[-1.36, 0.044, 0.24]} rotation={[-Math.PI / 2, 0, 0.2]}>
        <planeGeometry args={[0.11, 0.11]} />
        <meshStandardMaterial color="#f0a35e" roughness={0.85} />
      </mesh>
      <mesh position={[-1.34, 0.052, 0.44]} rotation={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.2, 0.02, 0.26]} />
        <meshStandardMaterial color="#ebe3d9" roughness={0.85} />
      </mesh>
      <mesh position={[-1.12, 0.1, 0.18]} castShadow>
        <cylinderGeometry args={[0.05, 0.045, 0.11, 14]} />
        <meshStandardMaterial color="#e9e3ef" roughness={0.45} />
      </mesh>

      {/* 04 CONTACT: Desk Smartphone */}
      <group
        position={[-0.02, 0.054, 0.48]}
        rotation={[-Math.PI / 2, 0, -0.32]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('contact');
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.15, 0.28, 0.018]} />
          <meshStandardMaterial color="#12131c" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.011]}>
          <planeGeometry args={[0.132, 0.255]} />
          <meshStandardMaterial
            map={textures.phone}
            emissive="#ffffff"
            emissiveMap={textures.phone}
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {/* 02 EXPERIENCE: Backlit Wall Pegboard with Dynamic 3D Flippable Lanyard Badges */}
      <group
        position={PEGBOARD_POS}
        onClick={(e) => {
          if (dockedSection !== 'experience') {
            e.stopPropagation();
            onSelectHotspot('experience');
          }
        }}
      >
        <mesh position={[0, 0, -0.022]}>
          <planeGeometry args={[1.44, 0.74]} />
          <meshStandardMaterial
            color="#4a5578"
            emissive="#6474a8"
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1.38, 0.68, 0.028]} />
          <meshStandardMaterial map={textures.pegboard} roughness={0.78} />
        </mesh>

        {badgeEntries.map((entry, idx) => (
          <PegboardBadge3D
            key={entry.id}
            entry={entry}
            index={idx}
            total={badgeEntries.length}
            isFocused={idx === activeBadgeIndex}
            isFlipped={flippedBadgeId === entry.id}
            dockedExperience={dockedSection === 'experience'}
            onSelect={() => onSelectBadge(idx, entry.id)}
          />
        ))}
      </group>

      {/* Right Back: Low Cabinet + Glowing Speaker + Side Table */}
      <group position={[1.25, -0.46, -1.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.85, 0.62, 0.42]} />
          <meshStandardMaterial color="#181b28" roughness={0.8} />
        </mesh>
        <group position={[-0.22, 0.44, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.26, 0.18]} />
            <meshStandardMaterial color="#141620" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.02, 0.095]}>
            <ringGeometry args={[0.045, 0.065, 24]} />
            <meshBasicMaterial color="#ff9ebb" />
          </mesh>
        </group>
      </group>

      <group position={[2.2, -0.48, -1.05]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.72, 0.04, 0.48]} />
          <meshStandardMaterial color="#1a1c28" />
        </mesh>
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[0.38, 0.02, 0.26]} />
          <meshStandardMaterial color="#12141e" />
        </mesh>
        <mesh position={[0, 0.36, -0.11]} rotation={[-0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.38, 0.24, 0.015]} />
          <meshStandardMaterial color="#151824" emissive="#20253a" emissiveIntensity={0.4} />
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
