import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { SectionId } from '../../types/portfolio';
import {
  DEFAULT_ROOM_CAMERA,
  getExperienceBadgeCamera,
  ROOM_HOTSPOTS,
} from './hotspots';

interface CameraRigProps {
  dockedSection: SectionId | null;
  activeBadgeIndex: number;
  badgeCount: number;
  onUserDrag?: () => void;
}

export function CameraRig({
  dockedSection,
  activeBadgeIndex,
  badgeCount,
  onUserDrag,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.position));
  const desiredTarget = useRef(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.target));
  const isLerping = useRef(false);

  useEffect(() => {
    let nextPose = DEFAULT_ROOM_CAMERA;
    if (dockedSection === 'experience') {
      nextPose = getExperienceBadgeCamera(activeBadgeIndex, badgeCount);
    } else if (dockedSection) {
      const hotspot = ROOM_HOTSPOTS.find((h) => h.section === dockedSection);
      if (hotspot) nextPose = hotspot.camera;
    }

    desiredPos.current.set(...nextPose.position);
    desiredTarget.current.set(...nextPose.target);
    isLerping.current = true;
  }, [dockedSection, activeBadgeIndex, badgeCount]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isLerping.current) {
      const step = 1 - Math.exp(-6.2 * Math.min(delta, 0.05));
      camera.position.lerp(desiredPos.current, step);
      controls.target.lerp(desiredTarget.current, step);
      controls.update();

      const posDist = camera.position.distanceTo(desiredPos.current);
      const targetDist = controls.target.distanceTo(desiredTarget.current);
      if (posDist < 0.02 && targetDist < 0.02) {
        camera.position.copy(desiredPos.current);
        controls.target.copy(desiredTarget.current);
        controls.update();
        isLerping.current = false;
      }
    } else if (dockedSection === null && camera.position.x > 9.8) {
      // Prevent clipping past the right wall / sofa boundary
      camera.position.x = 9.8;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.065}
      rotateSpeed={0.65}
      zoomSpeed={0.75}
      enabled={dockedSection === null}
      onStart={() => {
        isLerping.current = false;
        onUserDrag?.();
      }}
      minDistance={dockedSection === null ? 7.0 : 0.4}
      maxDistance={16.5}
      minPolarAngle={Math.PI * 0.16}
      maxPolarAngle={Math.PI * 0.43}
      minAzimuthAngle={-0.28}
      maxAzimuthAngle={1.38}
    />
  );
}
