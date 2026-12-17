import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { SectionId } from '../../types/portfolio';
import { DEFAULT_ROOM_CAMERA, ROOM_HOTSPOTS } from './hotspots';

interface CameraRigProps {
  dockedSection: SectionId | null;
  onUserDrag?: () => void;
}

export function CameraRig({ dockedSection, onUserDrag }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.position));
  const desiredTarget = useRef(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.target));
  const isLerping = useRef(false);

  useEffect(() => {
    const hotspot = dockedSection
      ? ROOM_HOTSPOTS.find((h) => h.section === dockedSection)
      : null;

    const nextPose = hotspot ? hotspot.camera : DEFAULT_ROOM_CAMERA;
    desiredPos.current.set(...nextPose.position);
    desiredTarget.current.set(...nextPose.target);
    isLerping.current = true;
  }, [dockedSection]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !isLerping.current) return;

    const step = 1 - Math.exp(-5.8 * Math.min(delta, 0.05));
    camera.position.lerp(desiredPos.current, step);
    controls.target.lerp(desiredTarget.current, step);
    controls.update();

    const posDist = camera.position.distanceTo(desiredPos.current);
    const targetDist = controls.target.distanceTo(desiredTarget.current);
    if (posDist < 0.015 && targetDist < 0.015) {
      camera.position.copy(desiredPos.current);
      controls.target.copy(desiredTarget.current);
      controls.update();
      isLerping.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.065}
      rotateSpeed={0.68}
      zoomSpeed={0.75}
      enabled={dockedSection === null}
      minDistance={1.9}
      maxDistance={4.2}
      minPolarAngle={Math.PI * 0.22}
      maxPolarAngle={Math.PI * 0.44}
      minAzimuthAngle={-Math.PI * 0.16}
      maxAzimuthAngle={Math.PI * 0.34}
      onStart={() => {
        isLerping.current = false;
        onUserDrag?.();
      }}
    />
  );
}
