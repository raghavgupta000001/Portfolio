import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SectionId } from '../../types/portfolio';
import {
  createBadgeTexture,
  createDuskWindowTexture,
  createMonitorBackTexture,
  createPegboardTexture,
  createPhoneTexture,
  createPosterTexture,
  createPrimaryMonitorTexture,
  createRobotBinaryFaceTexture,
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

export function DeskObjects({ dockedSection, onSelectHotspot }: DeskObjectsProps) {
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
      badges: [
        createBadgeTexture('#b91c1c', 'SYSTEMS', 'Developer'),
        createBadgeTexture('#0d9488', 'TRACEOPS', 'Builder'),
        createBadgeTexture('#18181b', 'CLOUDFLARE', 'Edge Stack'),
        createBadgeTexture('#1d4ed8', 'CAMPUS', 'Tech Lead'),
        createBadgeTexture('#6d28d9', 'OPEN SRC', 'Maintainer'),
      ],
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.monitorBack.dispose();
      textures.monitorFront.dispose();
      textures.robotFace.dispose();
      textures.window.dispose();
      textures.pegboard.dispose();
      textures.posterMountain.dispose();
      textures.posterSunset.dispose();
      textures.phone.dispose();
      textures.badges.forEach((b) => b.dispose());
    };
  }, [textures]);

  const badgeSpecs = [
    { x: -0.46, color: '#dc2626', rot: 0.03 },
    { x: -0.23, color: '#0d9488', rot: -0.02 },
    { x: 0, color: '#f0a35e', rot: 0.01 },
    { x: 0.23, color: '#2563eb', rot: -0.03 },
    { x: 0.46, color: '#7c3aed', rot: 0.02 },
  ];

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
        {/* Window Muntins */}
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
        {/* Small Potted Succulent */}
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
        {/* Sleeping Cat */}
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
        {/* Solid Desk Pedestal Base */}
        <mesh position={[0, -0.39, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.72, 1.02]} />
          <meshStandardMaterial color="#212230" roughness={0.85} />
        </mesh>
        {/* Tabletop */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.12, 0.075, 1.14]} />
          <meshStandardMaterial color="#181924" roughness={0.45} metalness={0.18} />
        </mesh>
        {/* Continuous Warm Amber LED Perimeter Rim */}
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[2.135, 0.018, 1.155]} />
          <meshStandardMaterial
            color="#ffb870"
            emissive="#ffb870"
            emissiveIntensity={1.65}
          />
        </mesh>
        {/* Felt Desk Mat */}
        <mesh position={[0, 0.041, -0.02]} receiveShadow>
          <boxGeometry args={[1.18, 0.006, 0.62]} />
          <meshStandardMaterial color="#12131c" roughness={0.95} />
        </mesh>
      </group>

      {/* 01 PROJECTS: Monitor Placed Cleanly on Left-Front Facing Robot */}
      <group
        position={[-0.96, 0.44, 0.16]}
        rotation={[0, -0.32, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('projects');
        }}
      >
        {/* Stand connecting cleanly under bottom bezel */}
        <mesh position={[0, -0.34, 0]} castShadow>
          <boxGeometry args={[0.08, 0.12, 0.06]} />
          <meshStandardMaterial color="#151722" metalness={0.5} />
        </mesh>
        <mesh position={[0, -0.39, 0]} receiveShadow>
          <boxGeometry args={[0.36, 0.02, 0.2]} />
          <meshStandardMaterial color="#191b28" metalness={0.4} />
        </mesh>
        {/* Monitor Body */}
        <mesh castShadow>
          <boxGeometry args={[1.02, 0.62, 0.042]} />
          <meshStandardMaterial color="#131520" roughness={0.5} metalness={0.25} />
        </mesh>
        {/* Back Face Facing Viewer ("PROJECTS") */}
        <mesh position={[0, 0, 0.023]}>
          <planeGeometry args={[0.96, 0.56]} />
          <meshStandardMaterial
            map={textures.monitorBack}
            emissive="#ffffff"
            emissiveMap={textures.monitorBack}
            emissiveIntensity={0.75}
          />
        </mesh>
        {/* Front Face Facing Robot (Hyprland OS Screen) */}
        <mesh position={[0, 0, -0.023]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.96, 0.56]} />
          <meshStandardMaterial
            map={textures.monitorFront}
            emissive="#ffffff"
            emissiveMap={textures.monitorFront}
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {/* Mechanical Keyboard & Mouse (straight in front of Robot) */}
      <group position={[-0.42, 0.055, 0.04]} rotation={[0, 0.16, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.02, 0.16]} />
          <meshStandardMaterial color="#272a3c" roughness={0.55} />
        </mesh>
        <mesh position={[0.3, 0.004, 0]} castShadow>
          <boxGeometry args={[0.075, 0.024, 0.11]} />
          <meshStandardMaterial color="#2c3042" roughness={0.5} />
        </mesh>
      </group>

      {/* 03 ABOUT: Robot Clearly Visible Beside Monitor with B&W 0/1 Binary Portrait Face */}
      <group
        position={[-0.34, 0.36, -0.26]}
        rotation={[0, 0.16, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('about');
        }}
      >
        {/* Robot Torso */}
        <mesh position={[0, -0.18, 0]} castShadow>
          <boxGeometry args={[0.28, 0.3, 0.2]} />
          <meshStandardMaterial color="#dcd9e2" roughness={0.55} />
        </mesh>
        {/* Robot Arms Reaching Toward Keyboard */}
        {[-0.19, 0.19].map((ax, i) => (
          <mesh key={i} position={[ax, -0.16, 0.1]} rotation={[0.5, 0, 0]} castShadow>
            <boxGeometry args={[0.075, 0.08, 0.24]} />
            <meshStandardMaterial color="#2a2d3d" roughness={0.5} />
          </mesh>
        ))}
        {/* Robot CRT Head */}
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[0.48, 0.38, 0.28]} />
          <meshStandardMaterial color="#222536" roughness={0.5} />
        </mesh>
        {/* B&W Binary 0/1 Portrait Screen */}
        <mesh position={[0, 0.24, 0.143]}>
          <planeGeometry args={[0.4, 0.29]} />
          <meshStandardMaterial
            map={textures.robotFace}
            emissive="#ffffff"
            emissiveMap={textures.robotFace}
            emissiveIntensity={0.95}
          />
        </mesh>
        {/* Dual Antennas */}
        {[-0.12, 0.12].map((ax, idx) => (
          <mesh key={idx} position={[ax, 0.49, 0]} rotation={[0, 0, idx === 0 ? 0.15 : -0.15]}>
            <cylinderGeometry args={[0.008, 0.008, 0.14, 8]} />
            <meshStandardMaterial color="#2a2d3d" metalness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Pink Articulated Desk Lamp */}
      <group position={[-1.42, 0.04, -0.12]}>
        <mesh position={[0, 0.015, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.11, 0.028, 14]} />
          <meshStandardMaterial color="#242636" />
        </mesh>
        <mesh position={[0.02, 0.24, 0.02]} rotation={[0, 0, -0.14]} castShadow>
          <cylinderGeometry args={[0.014, 0.014, 0.46, 8]} />
          <meshStandardMaterial color="#1d1f2c" metalness={0.5} />
        </mesh>
        <mesh position={[0.12, 0.48, 0.06]} rotation={[0, 0, 0.55]} castShadow>
          <coneGeometry args={[0.13, 0.17, 16, 1, true]} />
          <meshStandardMaterial color="#d96b96" side={THREE.DoubleSide} roughness={0.45} />
        </mesh>
        <mesh position={[0.1, 0.42, 0.06]}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color="#ffd6a5" emissive="#ffc68c" emissiveIntensity={2.8} />
        </mesh>
      </group>

      {/* Sticky Note, Notebook & Mug on Left Side of Desk */}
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

      {/* 04 CONTACT: Desk Smartphone on Front-Right Corner */}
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

      {/* 02 EXPERIENCE: Backlit Wall Pegboard with Hanging Lanyard Badges */}
      <group
        position={[1.35, 1.02, -1.52]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot('experience');
        }}
      >
        {/* Soft Backlit Halo */}
        <mesh position={[0, 0, -0.022]}>
          <planeGeometry args={[1.44, 0.74]} />
          <meshStandardMaterial
            color="#4a5578"
            emissive="#6474a8"
            emissiveIntensity={0.45}
          />
        </mesh>
        {/* Perforated Dark Pegboard */}
        <mesh castShadow>
          <boxGeometry args={[1.38, 0.68, 0.028]} />
          <meshStandardMaterial map={textures.pegboard} roughness={0.78} />
        </mesh>
        {/* 5 Hanging Lanyard Badges */}
        {badgeSpecs.map((spec, idx) => (
          <group key={idx} position={[spec.x, -0.08, 0.035]} rotation={[0, 0, spec.rot]}>
            {/* Lanyard Strap */}
            <mesh position={[0, 0.22, 0]}>
              <boxGeometry args={[0.024, 0.34, 0.008]} />
              <meshStandardMaterial color={spec.color} roughness={0.6} />
            </mesh>
            {/* Card */}
            <mesh position={[0, -0.06, 0.005]} castShadow>
              <boxGeometry args={[0.18, 0.24, 0.01]} />
              <meshStandardMaterial map={textures.badges[idx]} roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Right Back: Low Cabinet + Glowing Speaker + Side Table & Plant */}
      <group position={[1.25, -0.46, -1.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.85, 0.62, 0.42]} />
          <meshStandardMaterial color="#181b28" roughness={0.8} />
        </mesh>
        {/* Studio Speaker with Pink Ring */}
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

      {/* Homelab Side Table + Laptop + Potted Plant */}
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
