import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExperienceEntry } from '../../data/experience';
import type { SectionId } from '../../types/portfolio';
import {
  createBadgeBackTexture,
  createBadgeTexture,
  createDeskGlowSkirtTexture,
  createDuskWindowTexture,
  createHerringboneFloorTexture,
  createMonitorBackTexture,
  createPaneledWallTexture,
  createPegboardHaloTexture,
  createPegboardTexture,
  createPhoneTexture,
  createPosterTexture,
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
  settledSection: SectionId | null;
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

function createRectFrameGeometry(
  outerW: number,
  outerH: number,
  innerW: number,
  innerH: number,
  depth: number
) {
  const hw = outerW / 2;
  const hh = outerH / 2;
  const iw = innerW / 2;
  const ih = innerH / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-iw, -ih);
  hole.lineTo(iw, -ih);
  hole.lineTo(iw, ih);
  hole.lineTo(-iw, ih);
  hole.closePath();
  shape.holes.push(hole);

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });
}

function createRoundedRingSkirtGeometry(
  outerW: number,
  outerD: number,
  outerR: number,
  innerW: number,
  innerD: number,
  innerR: number,
  height: number
) {
  const shape = createRoundedRectShape(outerW, outerD, outerR);
  const hole = createRoundedRectShape(innerW, innerD, innerR);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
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
  const hangGroupRef = useRef<THREE.Group | null>(null);
  const cardGroupRef = useRef<THREE.Group | null>(null);
  const frontMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const backMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const pullRef = useRef(0);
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
    const hang = hangGroupRef.current;
    const card = cardGroupRef.current;
    if (!hang || !card) return;

    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const shouldPull = dockedExperience && isFocused && isFlipped;
    pullRef.current = THREE.MathUtils.damp(pullRef.current, shouldPull ? 1 : 0, 9, dt);

    // Continuous gentle pendulum shake & forward lean (alive in both idle & zoomed views)
    const swayAmp = 1 - pullRef.current * 0.72;
    const targetRotZ = Math.sin(t * 1.15 + index * 1.7) * 0.036 * swayAmp;
    const targetRotX =
      0.026 * (1 - pullRef.current) + Math.sin(t * 0.85 + index * 2.1) * 0.014 * swayAmp;

    hang.rotation.z = THREE.MathUtils.damp(hang.rotation.z, targetRotZ, 8, dt);
    hang.rotation.x = THREE.MathUtils.damp(hang.rotation.x, targetRotX, 8, dt);

    // Second click pulls card forward off the pegboard and flips 180° cleanly
    const targetRotY = isFlipped ? Math.PI : 0;
    const targetZ = shouldPull ? 0.16 : dockedExperience && isFocused ? 0.05 : 0.02;
    const targetScale = dockedExperience && isFocused ? 1.05 : 1;

    card.rotation.y = THREE.MathUtils.damp(card.rotation.y, targetRotY, 8, dt);
    card.position.z = THREE.MathUtils.damp(card.position.z, targetZ, 9, dt);
    const s = THREE.MathUtils.damp(card.scale.x, targetScale, 8, dt);
    card.scale.setScalar(s);

    // Dim neighboring inactive cards when zoomed into Experience so active card pops
    const targetBright = dockedExperience && !isFocused ? 0.45 : 1;
    const targetEmissive = dockedExperience && !isFocused ? 0.02 : dockedExperience && isFocused ? 0.16 : 0.06;
    if (frontMatRef.current) {
      const c = THREE.MathUtils.damp(frontMatRef.current.color.r, targetBright, 7, dt);
      frontMatRef.current.color.setRGB(c, c, c);
      frontMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        frontMatRef.current.emissiveIntensity,
        targetEmissive,
        7,
        dt
      );
    }
    if (backMatRef.current) {
      const c = THREE.MathUtils.damp(backMatRef.current.color.r, targetBright, 7, dt);
      backMatRef.current.color.setRGB(c, c, c);
    }
  });

  return (
    // Anchor at pegboard hook height (local y = +0.93) so card swings naturally from pin
    <group position={[localX, 0.93, 0.075]}>
      {/* Metallic pegboard pin */}
      <mesh position={[0, 0.02, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.06, 12]} />
        <meshStandardMaterial color="#b4bac8" metalness={0.7} roughness={0.3} />
      </mesh>

      <group ref={hangGroupRef}>
        {/* Lanyard Strap + Metal Clip */}
        <mesh position={[0, -0.35, -0.008]}>
          <boxGeometry args={[0.085, 0.72, 0.02]} />
          <meshStandardMaterial color={palette.strap} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.68, 0.005]}>
          <boxGeometry args={[0.145, 0.08, 0.036]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.65} roughness={0.35} />
        </mesh>

        {/* Flippable 3D ID Card centered at pegboard local y = -0.25 */}
        <group
          ref={cardGroupRef}
          position={[0, -1.18, 0.02]}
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
            <boxGeometry args={[0.72, 0.98, 0.024]} />
            <meshStandardMaterial color="#d2d5e0" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <planeGeometry args={[0.7, 0.96]} />
            <meshStandardMaterial
              ref={frontMatRef}
              map={frontTex}
              roughness={0.45}
              emissive="#ffffff"
              emissiveMap={frontTex}
              emissiveIntensity={0.06}
            />
          </mesh>
          <mesh position={[0, 0, -0.014]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.7, 0.96]} />
            <meshStandardMaterial
              ref={backMatRef}
              map={backTex}
              roughness={0.45}
              emissive="#ffffff"
              emissiveMap={backTex}
              emissiveIntensity={0.14}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function DeskObjects({
  dockedSection,
  settledSection,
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
      wallSide: createWallMap(wallBase, 15.2, 10),
      wallFront: createWallMap(wallBase, 19.0, 10),
      wallBase,
      monitorBack: createMonitorBackTexture(),
      monitorFront: createPrimaryMonitorTexture(),
      robotFace: createRobotBinaryFaceTexture(),
      window: createDuskWindowTexture(),
      pegboard: createPegboardTexture(),
      pegboardHalo: createPegboardHaloTexture(),
      deskGlowSkirt: createDeskGlowSkirtTexture(),
      phone: createPhoneTexture(),
      posterMountain: createPosterTexture('mountain'),
      posterSunset: createPosterTexture('sunset'),
      posterCity: createPosterTexture('city'),
    };
  }, []);

  const geometries = useMemo(() => {
    return {
      deskTop: createRoundedDeskGeometry(5.98, 2.61, 0.085, 0.35),
      deskUnderRim: createRoundedDeskGeometry(5.92, 2.55, 0.05, 0.33),
      deskLedPerimeter: createRoundedDeskGeometry(6.03, 2.66, 0.052, 0.365),
      deskGlowRing: createRoundedRingSkirtGeometry(6.14, 2.77, 0.4, 5.88, 2.51, 0.32, 0.14),
      deskBody: createRoundedDeskGeometry(5.76, 2.4, 1.45, 0.3),
      pegboardNeonRim: createRectFrameGeometry(4.55, 2.75, 4.45, 2.65, 0.04),
    };
  }, []);

  const cutoutMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0,
        blending: THREE.NoBlending,
        fog: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
      Object.values(geometries).forEach((geo) => geo.dispose());
      cutoutMaterial.dispose();
    };
  }, [textures, geometries, cutoutMaterial]);

  const robotHeadRef = useRef<THREE.Group | null>(null);
  const robotChestDotRef = useRef<THREE.Mesh | null>(null);
  const monitorMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const deskLedMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const deskGlowMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const boardRimMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const boardHaloMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const [deskHovered, setDeskHovered] = useState(false);
  const [deskClicked, setDeskClicked] = useState(false);
  const [boardHovered, setBoardHovered] = useState(false);

  const deskActive = deskClicked || dockedSection === 'projects' || dockedSection === 'contact';
  const boardLit = boardHovered || dockedSection === 'experience';

  useEffect(() => {
    if (!deskHovered && !boardHovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [deskHovered, boardHovered]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (robotHeadRef.current) {
      if (dockedSection === 'about') {
        robotHeadRef.current.rotation.y = THREE.MathUtils.damp(robotHeadRef.current.rotation.y, 0, 12, dt);
        robotHeadRef.current.rotation.x = THREE.MathUtils.damp(robotHeadRef.current.rotation.x, 0, 12, dt);
      } else {
        robotHeadRef.current.rotation.y = THREE.MathUtils.damp(
          robotHeadRef.current.rotation.y,
          Math.sin(t * 0.75) * 0.05,
          6,
          dt
        );
        robotHeadRef.current.rotation.x = THREE.MathUtils.damp(
          robotHeadRef.current.rotation.x,
          -0.04 + Math.sin(t * 1.1) * 0.02,
          6,
          dt
        );
      }
    }
    if (robotChestDotRef.current) {
      const mat = robotChestDotRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.1 + Math.sin(t * 2.4) * 0.35;
    }

    if (monitorMatRef.current) {
      const dimForProjects = dockedSection === 'projects' ? 0 : 1.15;
      monitorMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        monitorMatRef.current.emissiveIntensity,
        dimForProjects,
        10,
        dt
      );
      const colVal = THREE.MathUtils.damp(
        monitorMatRef.current.color.r,
        dockedSection === 'projects' ? 0.015 : 1.0,
        10,
        dt
      );
      monitorMatRef.current.color.setRGB(colVal, colVal, colVal);
    }

    // Animate desk neon perimeter strip & glow skirt (idle amber -> hover bright amber -> click/docked pink-gold bloom)
    const deskEmissiveGoal = new THREE.Color(
      deskActive ? '#ff9ebb' : deskHovered ? '#ffc685' : '#e88b3c'
    );
    const deskColorGoal = new THREE.Color(
      deskActive ? '#ffd6e6' : deskHovered ? '#ffdfb3' : '#a85a1c'
    );
    const deskSkirtGoal = new THREE.Color(
      deskActive ? '#ff9ebb' : deskHovered ? '#ffd4a3' : '#ffbd80'
    );
    const targetDeskIntensity = deskActive ? 2.8 : deskHovered ? 1.65 : 0.95;
    const targetDeskOpacity = deskActive ? 0.92 : deskHovered ? 0.56 : 0.34;
    if (deskLedMatRef.current) {
      deskLedMatRef.current.color.lerp(deskColorGoal, 1 - Math.exp(-9 * dt));
      deskLedMatRef.current.emissive.lerp(deskEmissiveGoal, 1 - Math.exp(-9 * dt));
      deskLedMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        deskLedMatRef.current.emissiveIntensity,
        targetDeskIntensity,
        9,
        dt
      );
    }
    if (deskGlowMatRef.current) {
      deskGlowMatRef.current.color.lerp(deskSkirtGoal, 1 - Math.exp(-9 * dt));
      deskGlowMatRef.current.opacity = THREE.MathUtils.damp(
        deskGlowMatRef.current.opacity,
        targetDeskOpacity,
        9,
        dt
      );
    }

    // Animate pegboard neon tube border & wall halo (shifts cool lavender -> vibrant pink & brighter on hover/click)
    const rimGoal = new THREE.Color(boardLit ? '#ffb3ce' : '#eef1ff');
    const haloGoal = new THREE.Color(boardLit ? '#ffa8c8' : '#dfe6ff');
    if (boardRimMatRef.current) {
      boardRimMatRef.current.color.lerp(rimGoal, 1 - Math.exp(-8 * dt));
    }
    if (boardHaloMatRef.current) {
      boardHaloMatRef.current.color.lerp(haloGoal, 1 - Math.exp(-8 * dt));
      boardHaloMatRef.current.opacity = THREE.MathUtils.damp(
        boardHaloMatRef.current.opacity,
        boardLit ? 1.0 : 0.72,
        8,
        dt
      );
    }
  });

  const monitorClickable = dockedSection === null;
  const aboutClickable = dockedSection === null;
  const contactClickable = dockedSection === null;

  return (
    <group>
      {/* ======================== STUDIO ROOM SHELL ======================== */}
      {/* Herringbone Hardwood Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0, 3.2]} receiveShadow>
        <planeGeometry args={[28, 28]} />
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
      <mesh position={[-6.625, 5, 3.0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 10, 15.2]} />
        <meshStandardMaterial map={textures.wallSide} roughness={0.9} />
      </mesh>

      {/* Front Studio Wall (z = +11.4, visible behind Monitor in Robot-POV 01 Projects view) */}
      <mesh position={[3.0, 5, 11.525]} receiveShadow>
        <boxGeometry args={[19.2, 10, 0.25]} />
        <meshStandardMaterial map={textures.wallFront} roughness={0.9} />
      </mesh>
      <mesh position={[3.0, 0.18, 11.37]} receiveShadow>
        <boxGeometry args={[19.0, 0.36, 0.06]} />
        <meshStandardMaterial color="#2b2d33" roughness={0.7} />
      </mesh>
      <mesh position={[3.0, 0.375, 11.365]}>
        <boxGeometry args={[19.0, 0.03, 0.065]} />
        <meshStandardMaterial color="#7c7c82" metalness={0.55} roughness={0.35} />
      </mesh>
      {/* Warm Fairy String Light Bulbs draped across Front Wall for cozy Robot-POV backdrop */}
      {[-3.8, -2.5, -1.2, 0.2, 1.6, 2.9, 4.1].map((bx, idx) => {
        const sagY = 4.95 - Math.sin(((bx + 3.8) / 7.9) * Math.PI) * 0.65;
        return (
          <mesh key={idx} position={[bx, sagY, 11.28]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial
              color="#ffd699"
              emissive="#ffb86c"
              emissiveIntensity={2.1}
            />
          </mesh>
        );
      })}

      {/* Baseboards + Metallic Trim */}
      <mesh position={[3.0, 0.18, -4.42]} receiveShadow>
        <boxGeometry args={[19.0, 0.36, 0.06]} />
        <meshStandardMaterial color="#2b2d33" roughness={0.7} />
      </mesh>
      <mesh position={[3.0, 0.375, -4.415]}>
        <boxGeometry args={[19.0, 0.03, 0.065]} />
        <meshStandardMaterial color="#7c7c82" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[-6.47, 0.18, 3.0]} receiveShadow>
        <boxGeometry args={[0.06, 0.36, 15.2]} />
        <meshStandardMaterial color="#2b2d33" roughness={0.7} />
      </mesh>
      <mesh position={[-6.465, 0.375, 3.0]}>
        <boxGeometry args={[0.065, 0.03, 15.2]} />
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
      <group
        position={[0, 0, 0.181]}
        onClick={(e) => {
          e.stopPropagation();
          setDeskClicked((prev) => !prev);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setDeskHovered(true);
        }}
        onPointerOut={() => setDeskHovered(false)}
      >
        {/* Desk Charcoal Pedestal Body (height 1.45 -> y=0..1.45) */}
        <mesh geometry={geometries.deskBody} position={[0, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#30323c" roughness={0.68} />
        </mesh>
        {/* Dark Recessed Under-Rim */}
        <mesh geometry={geometries.deskUnderRim} position={[0, 1.44, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#252730" roughness={0.55} />
        </mesh>
        {/* Exposed Golden-Amber Neon Perimeter Strip (lights up pink-gold when clicked/hovered) */}
        <mesh geometry={geometries.deskLedPerimeter} position={[0, 1.458, 0]}>
          <meshStandardMaterial
            ref={deskLedMatRef}
            color="#a85a1c"
            emissive="#e88b3c"
            emissiveIntensity={0.95}
            roughness={0.22}
          />
        </mesh>
        {/* Additive Warm Under-Rim Bloom Skirt */}
        <mesh geometry={geometries.deskGlowRing} position={[0, 1.39, 0]}>
          <meshBasicMaterial
            ref={deskGlowMatRef}
            map={textures.deskGlowSkirt}
            color="#ffbd80"
            transparent
            opacity={0.34}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        {/* Matte Top Surface (top face at y = 1.59) */}
        <mesh geometry={geometries.deskTop} position={[0, 1.505, 0]} castShadow receiveShadow>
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
          <mesh position={[0, 0, 0.046]} visible={settledSection !== 'projects'}>
            <planeGeometry args={[2.0, 1.12]} />
            <meshStandardMaterial
              ref={monitorMatRef}
              map={textures.monitorFront}
              emissive="#ffffff"
              emissiveMap={textures.monitorFront}
              emissiveIntensity={1.15}
              roughness={0.22}
            />
          </mesh>
          <mesh
            position={[0, 0, 0.046]}
            visible={settledSection === 'projects'}
            renderOrder={10}
          >
            <planeGeometry args={[2.0, 1.12]} />
            <primitive object={cutoutMaterial} attach="material" />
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
            <mesh position={[0, 0, 0.354]} visible={settledSection !== 'about'}>
              <planeGeometry args={[0.9, 0.7]} />
              <meshStandardMaterial
                map={textures.robotFace}
                emissive="#ffffff"
                emissiveMap={textures.robotFace}
                emissiveIntensity={1.15}
                roughness={0.22}
              />
            </mesh>
            <mesh
              position={[0, 0, 0.354]}
              visible={settledSection === 'about'}
              renderOrder={10}
            >
              <planeGeometry args={[0.9, 0.7]} />
              <primitive object={cutoutMaterial} attach="material" />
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
      <group
        position={PEGBOARD_POS}
        onClick={(e) => {
          if (dockedSection !== 'experience') {
            e.stopPropagation();
            onSelectHotspot('experience');
          }
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setBoardHovered(true);
        }}
        onPointerOut={() => setBoardHovered(false)}
      >
        {/* Multi-Exponential Additive Wall Halo Wash Behind Pegboard */}
        <mesh position={[0, 0, -0.044]}>
          <planeGeometry args={[5.85, 3.95]} />
          <meshBasicMaterial
            ref={boardHaloMatRef}
            map={textures.pegboardHalo}
            color="#dfe6ff"
            transparent
            opacity={0.72}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        {/* Crisp Luminous Neon Tube Frame Hugging Pegboard Perimeter */}
        <mesh geometry={geometries.pegboardNeonRim} position={[0, 0, -0.022]}>
          <meshBasicMaterial ref={boardRimMatRef} color="#eef1ff" toneMapped={false} />
        </mesh>

        {/* Pegboard Perforated Board */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.48, 2.68, 0.08]} />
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

      {/* ======================== DETAILED DESK ACCESSORIES ======================== */}
      {/* Articulated Pink Desk Lamp (bulb lands near [-1.92, 3.45, -0.75] matching key pointLight) */}
      <group position={[-2.48, 1.59, -0.75]}>
        {/* Heavy Round Base */}
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.32, 0.35, 0.08, 24]} />
          <meshStandardMaterial color="#2b2e36" roughness={0.45} metalness={0.35} />
        </mesh>
        {/* Lower Stem */}
        <mesh position={[-0.08, 0.56, 0]} rotation={[0, 0, 0.16]} castShadow>
          <cylinderGeometry args={[0.042, 0.048, 1.05, 12]} />
          <meshStandardMaterial color="#2b2e36" roughness={0.45} metalness={0.4} />
        </mesh>
        {/* Elbow Joint */}
        <mesh position={[-0.17, 1.06, 0]} castShadow>
          <sphereGeometry args={[0.075, 14, 14]} />
          <meshStandardMaterial color="#e6c38d" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Upper Arm reaching to [-1.92, 3.45, -0.75] */}
        <mesh position={[0.18, 1.49, 0]} rotation={[0, 0, -0.66]} castShadow>
          <cylinderGeometry args={[0.036, 0.042, 1.08, 12]} />
          <meshStandardMaterial color="#2b2e36" roughness={0.45} metalness={0.4} />
        </mesh>
        {/* Pink Lamp Shade + Warm Bulb */}
        <group position={[0.56, 1.88, 0]} rotation={[0, 0, -0.45]}>
          <mesh castShadow>
            <coneGeometry args={[0.34, 0.44, 24, 1, true]} />
            <meshStandardMaterial
              color="#ff9ebb"
              emissive="#ff7ea8"
              emissiveIntensity={0.22}
              roughness={0.36}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.09, 0.12, 16]} />
            <meshStandardMaterial color="#2b2e36" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial
              color="#ffd59a"
              emissive="#ffd59a"
              emissiveIntensity={2.8}
            />
          </mesh>
        </group>
      </group>

      {/* Ceramic Coffee Mug */}
      <group position={[-1.78, 1.59, -0.18]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.135, 0.125, 0.28, 20]} />
          <meshStandardMaterial color="#efe6d8" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.265, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.115, 18]} />
          <meshStandardMaterial color="#3c2618" roughness={0.25} />
        </mesh>
        <mesh position={[-0.145, 0.14, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.075, 0.022, 10, 18, Math.PI]} />
          <meshStandardMaterial color="#efe6d8" roughness={0.42} />
        </mesh>
      </group>

      {/* Hardcover Notebook & Stylus Pen */}
      <group position={[-1.42, 1.615, 0.44]} rotation={[0, 0.15, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.048, 0.88]} />
          <meshStandardMaterial color="#272934" roughness={0.62} />
        </mesh>
        <mesh position={[0.01, 0.026, 0]}>
          <boxGeometry args={[0.6, 0.012, 0.82]} />
          <meshStandardMaterial color="#eee6d8" roughness={0.8} />
        </mesh>
        <mesh position={[-0.29, 0.026, 0]}>
          <boxGeometry args={[0.06, 0.014, 0.88]} />
          <meshStandardMaterial color="#ff9ebb" roughness={0.45} />
        </mesh>
        <mesh position={[0.14, 0.042, 0.06]} rotation={[Math.PI / 2, 0, -0.35]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.56, 12]} />
          <meshStandardMaterial color="#d9c6a3" metalness={0.45} roughness={0.35} />
        </mesh>
      </group>

      {/* Pastel Sticky Notes */}
      <mesh position={[-2.18, 1.596, 0.58]} rotation={[-Math.PI / 2, 0, -0.18]} receiveShadow>
        <planeGeometry args={[0.3, 0.3]} />
        <meshStandardMaterial color="#f2d35b" roughness={0.85} />
      </mesh>
      <mesh position={[-2.02, 1.597, 0.88]} rotation={[-Math.PI / 2, 0, 0.12]} receiveShadow>
        <planeGeometry args={[0.28, 0.28]} />
        <meshStandardMaterial color="#f7a1c4" roughness={0.85} />
      </mesh>

      {/* Pen Cup & Accent Tools */}
      <group position={[2.32, 1.59, -0.78]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.125, 0.115, 0.32, 16]} />
          <meshStandardMaterial color="#2a2d37" roughness={0.5} />
        </mesh>
        <mesh position={[-0.03, 0.34, 0.02]} rotation={[0.1, 0, 0.12]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.28, 10]} />
          <meshStandardMaterial color="#f0a35e" roughness={0.4} />
        </mesh>
        <mesh position={[0.04, 0.35, -0.02]} rotation={[-0.08, 0, -0.14]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.3, 10]} />
          <meshStandardMaterial color="#ff9ebb" roughness={0.4} />
        </mesh>
      </group>

      {/* Detailed Phone Hotspot on Right Edge of Desk */}
      <group
        position={[2.25, 1.615, 0.35]}
        rotation={[0, 0.98, 0]}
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
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.045, 0.94]} />
          <meshStandardMaterial color="#181922" metalness={0.5} roughness={0.32} />
        </mesh>
        <mesh
          position={[0, 0.025, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          visible={settledSection !== 'contact'}
        >
          <planeGeometry args={[0.44, 0.86]} />
          <meshStandardMaterial
            map={textures.phone}
            emissive="#ffffff"
            emissiveMap={textures.phone}
            emissiveIntensity={1.05}
            roughness={0.22}
          />
        </mesh>
        <mesh
          position={[0, 0.025, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          visible={settledSection === 'contact'}
          renderOrder={10}
        >
          <planeGeometry args={[0.44, 0.86]} />
          <primitive object={cutoutMaterial} attach="material" />
        </mesh>
      </group>

      {/* ======================== LEFT WALL: POSTERS & LED BOOKSHELF ======================== */}
      {[
        { z: -2.15, tex: textures.posterMountain },
        { z: -0.3, tex: textures.posterSunset },
        { z: 1.55, tex: textures.posterCity },
      ].map((poster, i) => (
        <group key={i} position={[-6.46, 5.75, poster.z]} rotation={[0, Math.PI / 2, 0]}>
          {/* Charcoal Outer Frame */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.44, 1.82, 0.06]} />
            <meshStandardMaterial color="#23252c" roughness={0.55} />
          </mesh>
          {/* Matte Cream Mount */}
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[1.28, 1.66]} />
            <meshStandardMaterial color="#e8dfd3" roughness={0.85} />
          </mesh>
          {/* Poster Artwork */}
          <mesh position={[0, 0, 0.036]}>
            <planeGeometry args={[1.08, 1.44]} />
            <meshStandardMaterial map={poster.tex} roughness={0.62} />
          </mesh>
        </group>
      ))}

      {/* Floating Left-Wall Bookshelf + Under-Shelf Warm Glow */}
      <group position={[-6.02, 3.1, -0.3]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.12, 4.2]} />
          <meshStandardMaterial color="#6e6d72" roughness={0.7} />
        </mesh>
        {/* Warm LED Light Strip underneath */}
        <mesh position={[0.1, -0.065, 0]}>
          <boxGeometry args={[0.14, 0.02, 3.9]} />
          <meshStandardMaterial
            color="#ffb070"
            emissive="#ffb070"
            emissiveIntensity={2.0}
          />
        </mesh>

        {/* Books Row */}
        {[
          { z: -1.65, h: 0.72, t: 0.14, d: 0.56, color: '#d87a80', tilt: 0 },
          { z: -1.49, h: 0.66, t: 0.12, d: 0.54, color: '#e2b563', tilt: 0 },
          { z: -1.34, h: 0.76, t: 0.15, d: 0.58, color: '#5c7f71', tilt: 0 },
          { z: -1.16, h: 0.64, t: 0.13, d: 0.52, color: '#7a7594', tilt: 0.08 },
          { z: -0.62, h: 0.7, t: 0.14, d: 0.56, color: '#b56e65', tilt: 0 },
          { z: -0.45, h: 0.68, t: 0.13, d: 0.54, color: '#d9c4aa', tilt: 0 },
          { z: -0.29, h: 0.75, t: 0.15, d: 0.58, color: '#455068', tilt: 0 },
        ].map((book, idx) => (
          <mesh
            key={idx}
            position={[0.05, 0.06 + book.h / 2, book.z]}
            rotation={[book.tilt, 0, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[book.d, book.h, book.t]} />
            <meshStandardMaterial color={book.color} roughness={0.68} />
          </mesh>
        ))}

        {/* Small Succulent Ceramic Planter on Shelf */}
        <group position={[0.05, 0.06, 1.25]}>
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.16, 0.28, 16]} />
            <meshStandardMaterial color="#e6dfd7" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <dodecahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial color="#588c6e" roughness={0.65} />
          </mesh>
          <mesh position={[0.09, 0.32, 0.06]} castShadow>
            <dodecahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial color="#6da683" roughness={0.65} />
          </mesh>
        </group>
      </group>

      {/* ======================== BACK-LEFT BEANBAG + SLEEPING CAT ======================== */}
      <group position={[-4.65, 0, 1.65]}>
        {/* Sculpted Dusty-Pink Beanbag */}
        <mesh position={[0, 0.58, 0]} scale={[1.15, 0.76, 1.15]} castShadow receiveShadow>
          <sphereGeometry args={[1.05, 24, 18]} />
          <meshStandardMaterial color="#c97f7c" roughness={0.88} />
        </mesh>
        <mesh position={[-0.38, 0.96, -0.35]} rotation={[0.4, 0.5, -0.2]} scale={[0.9, 0.58, 0.7]} castShadow>
          <sphereGeometry args={[0.72, 20, 16]} />
          <meshStandardMaterial color="#be7471" roughness={0.88} />
        </mesh>
        {/* Striped Folded Throw Blanket */}
        <mesh position={[0.38, 0.86, 0.42]} rotation={[0.22, -0.4, -0.35]} castShadow>
          <boxGeometry args={[0.92, 0.16, 0.64]} />
          <meshStandardMaterial color="#e9dfd6" roughness={0.88} />
        </mesh>
        <mesh position={[0.38, 0.88, 0.42]} rotation={[0.22, -0.4, -0.35]}>
          <boxGeometry args={[0.93, 0.06, 0.24]} />
          <meshStandardMaterial color="#e07a9a" roughness={0.85} />
        </mesh>

        {/* Sleeping White Cat Curled Up on Beanbag */}
        <group position={[-0.08, 1.24, 0.06]} rotation={[0, 0.45, 0]}>
          <mesh scale={[1.25, 0.68, 0.95]} castShadow>
            <sphereGeometry args={[0.28, 18, 14]} />
            <meshStandardMaterial color="#ede9ef" roughness={0.72} />
          </mesh>
          {/* Cat Head + Triangular Ears */}
          <mesh position={[0.28, 0.09, 0.08]} castShadow>
            <sphereGeometry args={[0.17, 16, 14]} />
            <meshStandardMaterial color="#f2eef4" roughness={0.7} />
          </mesh>
          <mesh position={[0.26, 0.25, 0.0]} rotation={[0.15, 0, -0.2]} castShadow>
            <coneGeometry args={[0.06, 0.12, 4]} />
            <meshStandardMaterial color="#f2eef4" roughness={0.7} />
          </mesh>
          <mesh position={[0.26, 0.25, 0.16]} rotation={[-0.15, 0, -0.2]} castShadow>
            <coneGeometry args={[0.06, 0.12, 4]} />
            <meshStandardMaterial color="#f2eef4" roughness={0.7} />
          </mesh>
          {/* Curled Tail */}
          <mesh position={[-0.18, 0.02, 0.22]} rotation={[Math.PI / 2, 0, 0.4]} castShadow>
            <torusGeometry args={[0.16, 0.045, 8, 16, Math.PI * 1.1]} />
            <meshStandardMaterial color="#ede9ef" roughness={0.72} />
          </mesh>
        </group>
      </group>

      {/* ======================== CABINET + PINK-RING SPEAKER + DJ DECK ======================== */}
      <group position={[4.05, 0, -4.08]}>
        {/* Tapered Cabinet Feet */}
        {[
          [-0.92, 0.08, -0.22],
          [0.92, 0.08, -0.22],
          [-0.92, 0.08, 0.22],
          [0.92, 0.08, 0.22],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.04, 0.028, 0.16, 10]} />
            <meshStandardMaterial color="#1d1e26" roughness={0.5} />
          </mesh>
        ))}

        {/* Matte Navy-Charcoal Credenza Body */}
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.16, 0.94, 0.64]} />
          <meshStandardMaterial color="#2a2c38" roughness={0.65} />
        </mesh>
        {/* Cabinet Door Panels & Brass Handles */}
        <mesh position={[-0.52, 0.62, 0.326]} receiveShadow>
          <boxGeometry args={[1.0, 0.84, 0.02]} />
          <meshStandardMaterial color="#313342" roughness={0.6} />
        </mesh>
        <mesh position={[0.52, 0.62, 0.326]} receiveShadow>
          <boxGeometry args={[1.0, 0.84, 0.02]} />
          <meshStandardMaterial color="#313342" roughness={0.6} />
        </mesh>
        <mesh position={[-0.12, 0.66, 0.35]}>
          <boxGeometry args={[0.035, 0.22, 0.03]} />
          <meshStandardMaterial color="#b8925a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0.12, 0.66, 0.35]}>
          <boxGeometry args={[0.035, 0.22, 0.03]} />
          <meshStandardMaterial color="#b8925a" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Studio Monitor Speaker with Neon Pink Woofer Ring (y = 1.09..) */}
        <group position={[-0.72, 1.42, 0.02]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.66, 0.38]} />
            <meshStandardMaterial color="#1d1e25" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.09, 0.195]}>
            <torusGeometry args={[0.13, 0.016, 12, 24]} />
            <meshStandardMaterial color="#ff9ebb" emissive="#ff9ebb" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[0, -0.09, 0.192]}>
            <circleGeometry args={[0.12, 20]} />
            <meshStandardMaterial color="#111218" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.17, 0.195]}>
            <torusGeometry args={[0.06, 0.012, 10, 20]} />
            <meshStandardMaterial color="#ff9ebb" emissive="#ff9ebb" emissiveIntensity={1.3} />
          </mesh>
        </group>

        {/* Compact DJ Controller / Mixer */}
        <group position={[0.32, 1.15, 0.04]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.04, 0.11, 0.52]} />
            <meshStandardMaterial color="#1b1c24" roughness={0.4} metalness={0.35} />
          </mesh>
          {/* Twin Jog Platters with Warm/Pink Glowing Rings */}
          {[-0.31, 0.31].map((px, idx) => (
            <group key={idx} position={[px, 0.062, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.155, 0.155, 0.02, 20]} />
                <meshStandardMaterial color="#2c2e39" metalness={0.5} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.148, 0.011, 8, 24]} />
                <meshStandardMaterial
                  color={idx === 0 ? '#ffb070' : '#ff9ebb'}
                  emissive={idx === 0 ? '#ffb070' : '#ff9ebb'}
                  emissiveIntensity={1.4}
                />
              </mesh>
            </group>
          ))}
          {/* Center Mixer Faders */}
          <mesh position={[0, 0.065, 0.05]}>
            <boxGeometry args={[0.2, 0.02, 0.34]} />
            <meshStandardMaterial color="#2d303c" roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* ======================== HOMELAB RACK + LAPTOP + WHITE ROUTER ======================== */}
      <group position={[6.25, 0, -3.72]}>
        {/* 4 Upright Dark Steel Posts */}
        {[
          [-0.66, 1.2, -0.4],
          [0.66, 1.2, -0.4],
          [-0.66, 1.2, 0.4],
          [0.66, 1.2, 0.4],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]} castShadow>
            <boxGeometry args={[0.06, 2.4, 0.06]} />
            <meshStandardMaterial color="#22242b" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        {/* Shelf Trays */}
        {[0.24, 1.0, 1.76, 2.38].map((yPos, idx) => (
          <mesh key={idx} position={[0, yPos, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.38, 0.06, 0.86]} />
            <meshStandardMaterial color="#292b34" roughness={0.55} />
          </mesh>
        ))}

        {/* Bottom Tier: 2U Server / Switch + Mint Status LEDs */}
        <group position={[0, 0.46, 0.02]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.38, 0.68]} />
            <meshStandardMaterial color="#191b22" roughness={0.45} metalness={0.4} />
          </mesh>
          <mesh position={[-0.42, 0.06, 0.345]}>
            <boxGeometry args={[0.14, 0.035, 0.015]} />
            <meshStandardMaterial color="#a6f0c8" emissive="#a6f0c8" emissiveIntensity={1.8} />
          </mesh>
          <mesh position={[-0.22, 0.06, 0.345]}>
            <boxGeometry args={[0.08, 0.035, 0.015]} />
            <meshStandardMaterial color="#f0a35e" emissive="#f0a35e" emissiveIntensity={1.5} />
          </mesh>
        </group>

        {/* Middle Tier: NAS / Compute Node */}
        <group position={[0, 1.24, 0.02]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.12, 0.42, 0.66]} />
            <meshStandardMaterial color="#20222c" roughness={0.5} />
          </mesh>
          <mesh position={[0.38, 0, 0.336]}>
            <boxGeometry args={[0.12, 0.24, 0.015]} />
            <meshStandardMaterial color="#a6f0c8" emissive="#a6f0c8" emissiveIntensity={1.1} />
          </mesh>
        </group>

        {/* Top Tier (`y = 1.79`): Silver Homelab Laptop + White Dual-Antenna Router */}
        <group position={[-0.24, 1.81, 0.04]} rotation={[0, 0.18, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.03, 0.42]} />
            <meshStandardMaterial color="#7e828f" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.2, -0.2]} rotation={[-0.26, 0, 0]} castShadow>
            <boxGeometry args={[0.58, 0.38, 0.024]} />
            <meshStandardMaterial color="#6e7280" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.2, -0.185]} rotation={[-0.26, 0, 0]}>
            <planeGeometry args={[0.52, 0.32]} />
            <meshStandardMaterial color="#182230" emissive="#76a8c8" emissiveIntensity={0.45} />
          </mesh>
        </group>

        {/* White Wi-Fi Router */}
        <group position={[0.38, 1.86, 0.02]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.12, 0.28]} />
            <meshStandardMaterial color="#e4e4e6" roughness={0.4} />
          </mesh>
          <mesh position={[-0.12, 0.22, -0.08]} castShadow>
            <cylinderGeometry args={[0.016, 0.02, 0.36, 10]} />
            <meshStandardMaterial color="#d2d3d8" roughness={0.45} />
          </mesh>
          <mesh position={[0.12, 0.22, -0.08]} castShadow>
            <cylinderGeometry args={[0.016, 0.02, 0.36, 10]} />
            <meshStandardMaterial color="#d2d3d8" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.01, 0.145]}>
            <boxGeometry args={[0.18, 0.025, 0.012]} />
            <meshStandardMaterial color="#a6f0c8" emissive="#a6f0c8" emissiveIntensity={1.6} />
          </mesh>
        </group>
      </group>

      {/* ======================== MONSTERA PLANT + SOFA CORNER ======================== */}
      {/* Monstera Plant in White Pot + Wood Stand */}
      <group position={[8.65, 0, -3.04]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.48, 0.48, 12, 1, true]} />
          <meshStandardMaterial color="#6a4e3b" roughness={0.75} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.54, 0.46, 0.78, 22]} />
          <meshStandardMaterial color="#ece9e2" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.48, 20]} />
          <meshStandardMaterial color="#3b2b20" roughness={0.95} />
        </mesh>

        {/* Stylized Fanning Monstera Stems & Leaves */}
        {[
          { rx: 0.45, ry: 0.2, rz: 0.35, h: 1.05, s: 1.05 },
          { rx: -0.35, ry: 1.4, rz: -0.4, h: 1.25, s: 1.15 },
          { rx: 0.3, ry: 2.5, rz: -0.32, h: 1.15, s: 1.0 },
          { rx: -0.42, ry: 3.7, rz: 0.25, h: 0.95, s: 0.92 },
          { rx: 0.22, ry: 4.9, rz: 0.45, h: 1.18, s: 1.08 },
          { rx: -0.1, ry: 5.7, rz: -0.18, h: 1.38, s: 0.98 },
        ].map((leaf, idx) => (
          <group key={idx} position={[0, 1.12, 0]} rotation={[0, leaf.ry, 0]}>
            <mesh position={[0.14, leaf.h * 0.48, 0]} rotation={[0, 0, -0.28]} castShadow>
              <cylinderGeometry args={[0.024, 0.032, leaf.h, 8]} />
              <meshStandardMaterial color="#427255" roughness={0.7} />
            </mesh>
            <mesh
              position={[0.38, leaf.h * 0.94, 0]}
              rotation={[leaf.rx, 0, leaf.rz]}
              scale={[leaf.s * 1.15, 0.08, leaf.s * 0.92]}
              castShadow
            >
              <sphereGeometry args={[0.42, 14, 10]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#3b6e52' : '#4b8364'} roughness={0.58} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Sofa Edge Corner on Far Right */}
      <group position={[9.05, 0, 1.45]}>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.88, 3.2]} />
          <meshStandardMaterial color="#7a7d87" roughness={0.86} />
        </mesh>
        <mesh position={[0.72, 1.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 1.18, 3.2]} />
          <meshStandardMaterial color="#6e717b" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.95, -1.42]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.72, 0.36]} />
          <meshStandardMaterial color="#737680" roughness={0.86} />
        </mesh>
        {/* Warm Terracotta-Pink Throw Pillow */}
        <mesh position={[0.25, 1.12, -0.82]} rotation={[0.25, -0.3, -0.35]} castShadow>
          <boxGeometry args={[0.28, 0.68, 0.72]} />
          <meshStandardMaterial color="#c97f7c" roughness={0.85} />
        </mesh>
      </group>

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
