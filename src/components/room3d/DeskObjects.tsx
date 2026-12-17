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
  createHerringboneFloorTexture,
  createMonitorBackTexture,
  createPaneledWallTexture,
  createPegboardTexture,
  createPrimaryMonitorTexture,
  createRobotBinaryFaceTexture,
  createRugTexture,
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

function createRoundedRectShape(width: number, depth: number, radius: number) {
  const w = width / 2;
  const h = depth / 2;
  const r = Math.min(radius, w, h);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  return shape;
}

function createRoundedDeskGeometry(
  width: number,
  depth: number,
  thickness: number,
  radius: number
) {
  const shape = createRoundedRectShape(width, depth, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createWallMap(base: THREE.CanvasTexture, widthM: number, heightM: number) {
  const clone = base.clone();
  clone.needsUpdate = true;
  clone.wrapS = THREE.RepeatWrapping;
  clone.wrapT = THREE.RepeatWrapping;
  clone.repeat.set(Math.max(1, widthM / 2.8), Math.max(1, heightM / 2.8));
  return clone;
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
    meshRef.current.position.y = hotspot.markerPos[1] + Math.sin(t * 2.2) * 0.05;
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
        <octahedronGeometry args={[0.105, 0]} />
        <meshStandardMaterial
          color={hovered ? '#ffd1e0' : '#ff9ebb'}
          emissive="#ff9ebb"
          emissiveIntensity={hovered ? 2.4 : 1.4}
          roughness={0.2}
        />
      </mesh>

      {hovered && (
        <Html
          position={[hotspot.markerPos[0], hotspot.markerPos[1] + 0.36, hotspot.markerPos[2]]}
          center
          distanceFactor={9.5}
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
    const targetZ = dockedExperience && isFocused ? 0.24 : 0.095;
    const targetScale = dockedExperience && isFocused ? 1.09 : 1;
    const idleTiltZ = dockedExperience
      ? 0
      : Math.sin(clock.getElapsedTime() * 1.3 + index * 1.4) * 0.02;

    grp.rotation.y = THREE.MathUtils.damp(grp.rotation.y, targetRotY, 8, dt);
    grp.rotation.z = THREE.MathUtils.damp(grp.rotation.z, idleTiltZ, 6, dt);
    grp.position.z = THREE.MathUtils.damp(grp.position.z, targetZ, 8, dt);
    const s = THREE.MathUtils.damp(grp.scale.x, targetScale, 8, dt);
    grp.scale.setScalar(s);
  });

  return (
    <group position={[localX, -0.25, 0]}>
      {/* Lanyard Strap + Metal Clip */}
      <mesh position={[0, 0.78, 0.06]}>
        <boxGeometry args={[0.085, 0.86, 0.022]} />
        <meshStandardMaterial color={palette.strap} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.51, 0.075]}>
        <boxGeometry args={[0.145, 0.08, 0.036]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Flippable 3D ID Card */}
      <group
        ref={cardGroupRef}
        position={[0, 0, 0.095]}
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
          <boxGeometry args={[0.72, 0.98, 0.026]} />
          <meshStandardMaterial color="#1b1f33" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[0.695, 0.955]} />
          <meshStandardMaterial
            map={frontTex}
            roughness={0.45}
            emissive="#ffffff"
            emissiveMap={frontTex}
            emissiveIntensity={dockedExperience && isFocused ? 0.14 : 0.05}
          />
        </mesh>
        <mesh position={[0, 0, -0.015]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.695, 0.955]} />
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
    const wallBase = createPaneledWallTexture();
    return {
      floor: createHerringboneFloorTexture(),
      rug: createRugTexture(),
      wallLeftCol: createWallMap(wallBase, 2.1, 10),
      wallRightCol: createWallMap(wallBase, 10.6, 10),
      wallWinBot: createWallMap(wallBase, 6.3, 2.45),
      wallWinTop: createWallMap(wallBase, 6.3, 3.35),
      wallSide: createWallMap(wallBase, 11.6, 10),
      wallBase,
      monitorBack: createMonitorBackTexture(),
      monitorFront: createPrimaryMonitorTexture(),
      robotFace: createRobotBinaryFaceTexture(),
      window: createDuskWindowTexture(),
      pegboard: createPegboardTexture(),
    };
  }, []);

  const geometries = useMemo(() => {
    return {
      deskTop: createRoundedDeskGeometry(5.97, 2.6, 0.09, 0.35),
      deskUnderRim: createRoundedDeskGeometry(5.91, 2.54, 0.05, 0.33),
      deskLedPerimeter: createRoundedDeskGeometry(5.84, 2.47, 0.028, 0.31),
      deskBody: createRoundedDeskGeometry(5.78, 2.42, 1.5, 0.3),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
      Object.values(geometries).forEach((geo) => geo.dispose());
    };
  }, [textures, geometries]);

  const robotHeadRef = useRef<THREE.Group | null>(null);
  const robotChestDotRef = useRef<THREE.Mesh | null>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (robotHeadRef.current) {
      robotHeadRef.current.rotation.y = Math.sin(t * 0.75) * 0.05;
      robotHeadRef.current.rotation.x = -0.04 + Math.sin(t * 1.1) * 0.02;
    }
    if (robotChestDotRef.current) {
      const mat = robotChestDotRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.1 + Math.sin(t * 2.4) * 0.35;
    }
  });

  const monitorClickable = dockedSection === null;
  const aboutClickable = dockedSection === null;
  const contactClickable = dockedSection === null;

  return (
    <group>
      {/* ======================== STUDIO ROOM SHELL ======================== */}
      {/* Herringbone Hardwood Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.8, 0, 1.2]} receiveShadow>
        <planeGeometry args={[28, 24]} />
        <meshStandardMaterial map={textures.floor} roughness={0.94} />
      </mesh>

      {/* Diamond-Lattice Bordered Area Rug */}
      <mesh position={[0.5, 0.02, -0.6]} receiveShadow>
        <boxGeometry args={[9.0, 0.04, 6.0]} />
        <meshStandardMaterial map={textures.rug} roughness={0.95} />
      </mesh>

      {/* Back Wall (z = -4.45) built around window cutout (x in [-4.4, 1.9], y in [2.45, 6.65]) */}
      <mesh position={[-5.45, 5, -4.575]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 10, 0.25]} />
        <meshStandardMaterial map={textures.wallLeftCol} roughness={0.9} />
      </mesh>
      <mesh position={[7.2, 5, -4.575]} castShadow receiveShadow>
        <boxGeometry args={[10.6, 10, 0.25]} />
        <meshStandardMaterial map={textures.wallRightCol} roughness={0.9} />
      </mesh>
      <mesh position={[-1.25, 1.225, -4.575]} castShadow receiveShadow>
        <boxGeometry args={[6.3, 2.45, 0.25]} />
        <meshStandardMaterial map={textures.wallWinBot} roughness={0.9} />
      </mesh>
      <mesh position={[-1.25, 8.325, -4.575]} castShadow receiveShadow>
        <boxGeometry args={[6.3, 3.35, 0.25]} />
        <meshStandardMaterial map={textures.wallWinTop} roughness={0.9} />
      </mesh>

      {/* Left Wall (x = -6.5) */}
      <mesh position={[-6.625, 5, 1.2]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 10, 11.6]} />
        <meshStandardMaterial map={textures.wallSide} roughness={0.9} />
      </mesh>

      {/* Baseboards + Metallic Trim */}
      <mesh position={[3.0, 0.18, -4.42]} receiveShadow>
        <boxGeometry args={[19.0, 0.36, 0.06]} />
        <meshStandardMaterial color="#2b2d33" roughness={0.7} />
      </mesh>
      <mesh position={[3.0, 0.375, -4.415]}>
        <boxGeometry args={[19.0, 0.03, 0.065]} />
        <meshStandardMaterial color="#7c7c82" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[-6.47, 0.18, 1.2]} receiveShadow>
        <boxGeometry args={[0.06, 0.36, 11.6]} />
        <meshStandardMaterial color="#2b2d33" roughness={0.7} />
      </mesh>
      <mesh position={[-6.465, 0.375, 1.2]}>
        <boxGeometry args={[0.065, 0.03, 11.6]} />
        <meshStandardMaterial color="#7c7c82" metalness={0.55} roughness={0.35} />
      </mesh>

      {/* ======================== DUSK WINDOW & MUNTINS ======================== */}
      {/* Dusk Skyline Plane outside window (no castShadow so directional sunbeams pass through!) */}
      <mesh position={[-1.25, 4.55, -5.15]}>
        <planeGeometry args={[7.2, 5.0]} />
        <meshStandardMaterial
          map={textures.window}
          emissive="#ffffff"
          emissiveMap={textures.window}
          emissiveIntensity={0.92}
          roughness={0.25}
        />
      </mesh>

      {/* Window Frame & Deep Sill */}
      <mesh position={[-1.25, 2.41, -4.44]} castShadow receiveShadow>
        <boxGeometry args={[6.6, 0.14, 0.42]} />
        <meshStandardMaterial color="#222328" roughness={0.55} />
      </mesh>
      <mesh position={[-1.25, 6.68, -4.52]} castShadow>
        <boxGeometry args={[6.5, 0.12, 0.32]} />
        <meshStandardMaterial color="#222328" roughness={0.55} />
      </mesh>
      <mesh position={[-4.42, 4.55, -4.52]} castShadow>
        <boxGeometry args={[0.12, 4.3, 0.32]} />
        <meshStandardMaterial color="#222328" roughness={0.55} />
      </mesh>
      <mesh position={[1.92, 4.55, -4.52]} castShadow>
        <boxGeometry args={[0.12, 4.3, 0.32]} />
        <meshStandardMaterial color="#222328" roughness={0.55} />
      </mesh>
      {/* Window Cross Muntins (cast window-pane shadows across desk and floor) */}
      <mesh position={[-2.3, 4.55, -4.54]} castShadow>
        <boxGeometry args={[0.075, 4.2, 0.08]} />
        <meshStandardMaterial color="#202127" roughness={0.5} />
      </mesh>
      <mesh position={[-0.2, 4.55, -4.54]} castShadow>
        <boxGeometry args={[0.075, 4.2, 0.08]} />
        <meshStandardMaterial color="#202127" roughness={0.5} />
      </mesh>
      <mesh position={[-1.25, 4.55, -4.54]} castShadow>
        <boxGeometry args={[6.3, 0.075, 0.08]} />
        <meshStandardMaterial color="#202127" roughness={0.5} />
      </mesh>

      {/* ======================== ROUNDED LED DESK ======================== */}
      <group position={[0, 0, 0.181]}>
        {/* Desk Charcoal Pedestal Body (height 1.50 -> y=0..1.50) */}
        <mesh geometry={geometries.deskBody} position={[0, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#34363e" roughness={0.68} />
        </mesh>
        {/* Warm Orange Under-Desk Recessed LED Strip */}
        <mesh geometry={geometries.deskLedPerimeter} position={[0, 1.485, 0]}>
          <meshStandardMaterial
            color="#ffb070"
            emissive="#ffb070"
            emissiveIntensity={2.2}
            roughness={0.2}
          />
        </mesh>
        {/* Dark Outer Rim */}
        <mesh geometry={geometries.deskUnderRim} position={[0, 1.45, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#2c2e35" roughness={0.55} />
        </mesh>
        {/* Matte Top Surface (top face at y = 1.59) */}
        <mesh geometry={geometries.deskTop} position={[0, 1.5, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#0b0c0f" roughness={0.78} />
        </mesh>
      </group>

      {/* Desk Mat + Mechanical Keyboard + Wireless Mouse */}
      <mesh position={[0.25, 1.595, -0.45]} receiveShadow>
        <boxGeometry args={[2.9, 0.012, 1.25]} />
        <meshStandardMaterial color="#1d1e24" roughness={0.92} />
      </mesh>
      {/* Keyboard angled slightly toward Robot (z = -0.45) */}
      <group position={[0.15, 1.635, -0.48]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.07, 0.68]} />
          <meshStandardMaterial color="#2b2e37" roughness={0.45} />
        </mesh>
        {/* Dark keycaps block + Esc pink & spacebar accent */}
        <mesh position={[0, 0.04, 0]} castShadow>
          <boxGeometry args={[1.52, 0.032, 0.54]} />
          <meshStandardMaterial color="#40434e" roughness={0.42} />
        </mesh>
        <mesh position={[-0.68, 0.06, -0.2]}>
          <boxGeometry args={[0.1, 0.02, 0.09]} />
          <meshStandardMaterial color="#ff9ebb" emissive="#ff9ebb" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[-0.04, 0.06, 0.19]}>
          <boxGeometry args={[0.62, 0.02, 0.09]} />
          <meshStandardMaterial color="#e5dfd6" roughness={0.4} />
        </mesh>
      </group>
      {/* Mouse */}
      <mesh position={[1.32, 1.625, -0.45]} castShadow>
        <boxGeometry args={[0.22, 0.065, 0.38]} />
        <meshStandardMaterial color="#262830" roughness={0.35} />
      </mesh>

      {/* ======================== MONITOR (FACING STRAIGHT AT ROBOT -Z) ======================== */}
      <group
        position={[0.195, 1.59, 0.6]}
        rotation={[0, Math.PI, 0]}
        onClick={(e) => {
          if (!monitorClickable) return;
          e.stopPropagation();
          onSelectHotspot('projects');
        }}
        onPointerOver={(e) => {
          if (!monitorClickable) return;
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Stand Base & Neck */}
        <mesh position={[0, 0.022, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.044, 0.56]} />
          <meshStandardMaterial color="#181920" metalness={0.45} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.44, -0.18]} castShadow>
          <boxGeometry args={[0.18, 0.84, 0.12]} />
          <meshStandardMaterial color="#20222a" metalness={0.4} roughness={0.5} />
        </mesh>

        {/* Monitor Panel Assembly centered at y = 0.83 (world y = 2.42) */}
        <group position={[0, 0.83, 0]}>
          {/* Outer Chassis */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.14, 1.24, 0.085]} />
            <meshStandardMaterial color="#1b1c22" metalness={0.3} roughness={0.42} />
          </mesh>
          {/* Warm Accent Rear Handle/Bar */}
          <mesh position={[0, 0.25, -0.05]}>
            <boxGeometry args={[0.62, 0.08, 0.04]} />
            <meshStandardMaterial color="#ff9ebb" emissive="#ff9ebb" emissiveIntensity={0.45} />
          </mesh>
          {/* Front Screen: local +Z -> rotated Math.PI -> faces WORLD -Z directly at Robot! */}
          <mesh position={[0, 0, 0.046]}>
            <planeGeometry args={[2.0, 1.12]} />
            <meshStandardMaterial
              map={textures.monitorFront}
              emissive="#ffffff"
              emissiveMap={textures.monitorFront}
              emissiveIntensity={1.15}
              roughness={0.22}
            />
          </mesh>
          {/* Back Panel: local -Z -> rotated Math.PI -> faces WORLD +Z toward hero camera */}
          <mesh position={[0, 0, -0.046]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.95, 1.05]} />
            <meshStandardMaterial
              map={textures.monitorBack}
              roughness={0.55}
              emissive="#f4d1e2"
              emissiveMap={textures.monitorBack}
              emissiveIntensity={0.25}
            />
          </mesh>
        </group>
      </group>

      {/* ======================== CHAIR & SEATED BINARY ROBOT (FACING +Z) ======================== */}
      <group position={[0.195, 0, -1.55]}>
        {/* Office Swivel Chair */}
        <group position={[0, 0, -0.05]}>
          {/* 5-star caster base */}
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.09, 0.28, 12]} />
            <meshStandardMaterial color="#1f2128" metalness={0.5} roughness={0.45} />
          </mesh>
          {[0, 1, 2, 3, 4].map((idx) => {
            const angle = (idx * Math.PI * 2) / 5;
            return (
              <mesh
                key={idx}
                position={[Math.sin(angle) * 0.34, 0.065, Math.cos(angle) * 0.34]}
                rotation={[0, angle, 0]}
                castShadow
              >
                <boxGeometry args={[0.08, 0.07, 0.68]} />
                <meshStandardMaterial color="#23252d" roughness={0.5} />
              </mesh>
            );
          })}
          {/* Pneumatic stem */}
          <mesh position={[0, 0.56, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.72, 16]} />
            <meshStandardMaterial color="#2d3039" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Chair Seat Cushion */}
          <mesh position={[0, 0.96, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[1.22, 0.16, 1.18]} />
            <meshStandardMaterial color="#23262e" roughness={0.8} />
          </mesh>
          {/* Armrests */}
          <mesh position={[-0.66, 1.24, 0.06]} castShadow>
            <boxGeometry args={[0.12, 0.42, 0.68]} />
            <meshStandardMaterial color="#2c2f39" roughness={0.65} />
          </mesh>
          <mesh position={[0.66, 1.24, 0.06]} castShadow>
            <boxGeometry args={[0.12, 0.42, 0.68]} />
            <meshStandardMaterial color="#2c2f39" roughness={0.65} />
          </mesh>
          {/* High Chair Backrest behind robot */}
          <mesh position={[0, 1.88, -0.58]} rotation={[-0.08, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.08, 1.65, 0.14]} />
            <meshStandardMaterial color="#262832" roughness={0.78} />
          </mesh>
        </group>

        {/* Seated Robot facing +Z (looking straight at Monitor screen + visible to Hero Camera) */}
        <group
          onClick={(e) => {
            if (!aboutClickable) return;
            e.stopPropagation();
            onSelectHotspot('about');
          }}
          onPointerOver={(e) => {
            if (!aboutClickable) return;
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          {/* Seated Thighs / Legs */}
          <mesh position={[-0.24, 1.13, 0.34]} castShadow>
            <boxGeometry args={[0.3, 0.24, 0.72]} />
            <meshStandardMaterial color="#343844" roughness={0.55} />
          </mesh>
          <mesh position={[0.24, 1.13, 0.34]} castShadow>
            <boxGeometry args={[0.3, 0.24, 0.72]} />
            <meshStandardMaterial color="#343844" roughness={0.55} />
          </mesh>
          <mesh position={[-0.24, 0.68, 0.62]} castShadow>
            <boxGeometry args={[0.24, 0.74, 0.24]} />
            <meshStandardMaterial color="#b9ae9f" roughness={0.45} />
          </mesh>
          <mesh position={[0.24, 0.68, 0.62]} castShadow>
            <boxGeometry args={[0.24, 0.74, 0.24]} />
            <meshStandardMaterial color="#b9ae9f" roughness={0.45} />
          </mesh>

          {/* Torso */}
          <mesh position={[0, 1.72, -0.05]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 1.12, 0.56]} />
            <meshStandardMaterial color="#cfc2b2" roughness={0.42} />
          </mesh>
          {/* Dark Chest Vest Plate + Subtle Heartbeat LED */}
          <mesh position={[0, 1.76, 0.24]} castShadow>
            <boxGeometry args={[0.72, 0.78, 0.06]} />
            <meshStandardMaterial color="#2b2f38" roughness={0.52} />
          </mesh>
          <mesh ref={robotChestDotRef} position={[0, 1.9, 0.285]}>
            <boxGeometry args={[0.14, 0.08, 0.02]} />
            <meshStandardMaterial
              color="#f0a35e"
              emissive="#f0a35e"
              emissiveIntensity={1.2}
            />
          </mesh>

          {/* Articulated Shoulders & Arms reaching forward to the Keyboard */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.56, 2.02, -0.02]}>
              <mesh castShadow>
                <sphereGeometry args={[0.16, 16, 16]} />
                <meshStandardMaterial color="#2b2f38" roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.24, 0.2]} rotation={[-0.7, 0, 0]} castShadow>
                <boxGeometry args={[0.22, 0.56, 0.22]} />
                <meshStandardMaterial color="#cfc2b2" roughness={0.42} />
              </mesh>
              <mesh position={[side * -0.1, -0.34, 0.64]} rotation={[-1.25, 0, 0]} castShadow>
                <boxGeometry args={[0.2, 0.62, 0.2]} />
                <meshStandardMaterial color="#cfc2b2" roughness={0.42} />
              </mesh>
            </group>
          ))}

          {/* Neck */}
          <mesh position={[0, 2.38, -0.02]} castShadow>
            <cylinderGeometry args={[0.14, 0.16, 0.22, 16]} />
            <meshStandardMaterial color="#2c303a" roughness={0.5} />
          </mesh>

          {/* Head with Raghav's B&W 0/1 Binary Portrait Screen */}
          <group ref={robotHeadRef} position={[0, 2.91, 0.04]}>
            {/* Retro CRT Helmet Shell */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.08, 0.88, 0.68]} />
              <meshStandardMaterial color="#d2c6b6" roughness={0.38} />
            </mesh>
            {/* Dark Front Bezel */}
            <mesh position={[0, 0, 0.32]} castShadow>
              <boxGeometry args={[0.98, 0.78, 0.06]} />
              <meshStandardMaterial color="#101218" roughness={0.32} />
            </mesh>
            {/* Binary Face CRT Plane (+Z facing Monitor & Viewer) */}
            <mesh position={[0, 0, 0.354]}>
              <planeGeometry args={[0.9, 0.7]} />
              <meshStandardMaterial
                map={textures.robotFace}
                emissive="#ffffff"
                emissiveMap={textures.robotFace}
                emissiveIntensity={1.15}
                roughness={0.22}
              />
            </mesh>
            {/* Ear Pods + Pink-Tipped Antenna */}
            <mesh position={[-0.58, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
              <meshStandardMaterial color="#373b47" roughness={0.45} />
            </mesh>
            <mesh position={[0.58, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
              <meshStandardMaterial color="#373b47" roughness={0.45} />
            </mesh>
            <mesh position={[0.26, 0.54, -0.05]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 0.24, 10]} />
              <meshStandardMaterial color="#6e7385" metalness={0.5} />
            </mesh>
            <mesh position={[0.26, 0.67, -0.05]}>
              <sphereGeometry args={[0.058, 12, 12]} />
              <meshStandardMaterial
                color="#ff9ebb"
                emissive="#ff9ebb"
                emissiveIntensity={1.6}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* ======================== BACKLIT PEGBOARD & 3D EXPERIENCE BADGES ======================== */}
      <group position={PEGBOARD_POS}>
        {/* Soft Cool-White Halo Glow Panel behind Pegboard */}
        <mesh position={[0, 0, -0.04]}>
          <planeGeometry args={[5.28, 3.08]} />
          <meshStandardMaterial
            color="#dfe6ff"
            emissive="#dfe6ff"
            emissiveIntensity={0.45}
            transparent
            opacity={0.42}
            roughness={1}
          />
        </mesh>

        {/* Pegboard Perforated Board */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.92, 2.73, 0.08]} />
          <meshStandardMaterial map={textures.pegboard} roughness={0.78} />
        </mesh>

        {/* Hanging 3D Lanyard Badges */}
        {experiences.map((entry, index) => (
          <PegboardBadge3D
            key={entry.id}
            entry={entry}
            index={index}
            total={experiences.length}
            isFocused={index === activeBadgeIndex}
            isFlipped={flippedBadgeId === entry.id}
            dockedExperience={dockedSection === 'experience'}
            onSelect={() => onSelectBadge(index, entry.id)}
          />
        ))}
      </group>

      {/* Minimal Phone Target Marker Stand on right side of desk (detailed phone added in next pass) */}
      <mesh
        position={[2.25, 1.62, 0.35]}
        rotation={[0, 0.98, 0]}
        castShadow
        onClick={(e) => {
          if (!contactClickable) return;
          e.stopPropagation();
          onSelectHotspot('contact');
        }}
        onPointerOver={(e) => {
          if (!contactClickable) return;
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[0.42, 0.045, 0.78]} />
        <meshStandardMaterial color="#181922" metalness={0.45} roughness={0.35} />
      </mesh>

      {/* Floating Hotspot Diamonds */}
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
