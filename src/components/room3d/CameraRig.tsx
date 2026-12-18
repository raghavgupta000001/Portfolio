import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { SectionId } from '../../types/portfolio';
import {
  DEFAULT_ROOM_CAMERA,
  getExperienceBadgeCamera,
  INTRO_ROBOT_CAMERA,
  ROOM_HOTSPOTS,
} from './hotspots';

export type IntroStage = 'waiting' | 'pullout' | 'hero' | 'settled';

interface CameraRigProps {
  introStage: IntroStage;
  dockedSection: SectionId | null;
  activeBadgeIndex: number;
  badgeCount: number;
  onUserDrag?: () => void;
}

function cubicEaseInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function quinticSmootherstep(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

const INTRO_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...INTRO_ROBOT_CAMERA.position),
    new THREE.Vector3(0.85, 3.85, 0.85),
    new THREE.Vector3(4.5, 5.2, 4.9),
    new THREE.Vector3(...DEFAULT_ROOM_CAMERA.position),
  ],
  false,
  'centripetal'
);

const TEMP_POS = new THREE.Vector3();
const TEMP_TARGET = new THREE.Vector3();
const ROBOT_TARGET_VEC = new THREE.Vector3(...INTRO_ROBOT_CAMERA.target);
const DEFAULT_TARGET_VEC = new THREE.Vector3(...DEFAULT_ROOM_CAMERA.target);

export function CameraRig({
  introStage,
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

  // Intro pullout state (robot CRT -> full 3D room)
  const pulloutProgress = useRef(0);
  const prevIntroStage = useRef<IntroStage>(introStage);

  // Curved path state for orbiting gracefully into docked sections (especially 01 Projects front monitor)
  const dockCurve = useRef<THREE.CatmullRomCurve3 | null>(null);
  const dockStartTarget = useRef(new THREE.Vector3());
  const dockProgress = useRef(1);
  const dockDuration = useRef(1.45);
  const prevDockedSection = useRef<SectionId | null>(dockedSection);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;

    if (introStage === 'waiting') {
      cam.position.set(...INTRO_ROBOT_CAMERA.position);
      cam.fov = 38;
      cam.updateProjectionMatrix();
      if (controlsRef.current) {
        controlsRef.current.target.set(...INTRO_ROBOT_CAMERA.target);
        controlsRef.current.update();
      }
      isLerping.current = false;
      prevIntroStage.current = introStage;
      return;
    }

    if (introStage === 'pullout' && prevIntroStage.current !== 'pullout') {
      pulloutProgress.current = 0;
      isLerping.current = false;
      prevIntroStage.current = introStage;
      return;
    }

    if ((introStage === 'hero' || introStage === 'settled') && prevIntroStage.current === 'waiting') {
      cam.position.set(...DEFAULT_ROOM_CAMERA.position);
      cam.fov = 32;
      cam.updateProjectionMatrix();
      if (controlsRef.current) {
        controlsRef.current.target.set(...DEFAULT_ROOM_CAMERA.target);
        controlsRef.current.update();
      }
    }

    prevIntroStage.current = introStage;
  }, [camera, introStage]);

  useEffect(() => {
    if (introStage === 'waiting' || introStage === 'pullout') {
      prevDockedSection.current = dockedSection;
      return;
    }

    let nextPose = DEFAULT_ROOM_CAMERA;
    if (dockedSection === 'experience') {
      nextPose = getExperienceBadgeCamera(activeBadgeIndex, badgeCount);
    } else if (dockedSection) {
      const hotspot = ROOM_HOTSPOTS.find((h) => h.section === dockedSection);
      if (hotspot) nextPose = hotspot.camera;
    }

    const switchingToOrFromProjects =
      (dockedSection === 'projects' && prevDockedSection.current !== 'projects') ||
      (dockedSection === null && prevDockedSection.current === 'projects');

    desiredPos.current.set(...nextPose.position);
    desiredTarget.current.set(...nextPose.target);

    if (switchingToOrFromProjects) {
      // Orbit around the right side of desk/monitor instead of flying straight through monitor/robot
      const startPos = camera.position.clone();
      const endPos = desiredPos.current.clone();
      const waypointA =
        dockedSection === 'projects'
          ? new THREE.Vector3(5.1, 4.4, 2.2)
          : new THREE.Vector3(2.4, 3.0, -0.75);
      const waypointB =
        dockedSection === 'projects'
          ? new THREE.Vector3(2.2, 2.95, -0.75)
          : new THREE.Vector3(5.3, 4.6, 2.5);

      dockCurve.current = new THREE.CatmullRomCurve3(
        [startPos, waypointA, waypointB, endPos],
        false,
        'centripetal'
      );
      dockStartTarget.current.copy(
        controlsRef.current?.target ?? new THREE.Vector3(...DEFAULT_ROOM_CAMERA.target)
      );
      dockProgress.current = 0;
      dockDuration.current = 1.45;
      isLerping.current = false;
    } else {
      dockCurve.current = null;
      dockProgress.current = 1;
      isLerping.current = true;
    }

    prevDockedSection.current = dockedSection;
  }, [dockedSection, activeBadgeIndex, badgeCount, introStage, camera]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    const cam = camera as THREE.PerspectiveCamera;
    if (!controls) return;

    const dt = Math.min(delta, 0.05);

    if (introStage === 'waiting') {
      cam.position.set(...INTRO_ROBOT_CAMERA.position);
      controls.target.set(...INTRO_ROBOT_CAMERA.target);
      controls.update();
      return;
    }

    if (introStage === 'pullout') {
      // First ~0.4s stays on Robot CRT face for the horizontal wake-up scan flash, then pulls out smoothly
      pulloutProgress.current = Math.min(1, pulloutProgress.current + dt / 2.65);
      const pullRatio = THREE.MathUtils.clamp((pulloutProgress.current - 0.14) / 0.86, 0, 1);
      const eased = cubicEaseInOut(pullRatio);

      INTRO_CURVE.getPoint(eased, TEMP_POS);
      cam.position.copy(TEMP_POS);

      const lookT = THREE.MathUtils.smoothstep(eased, 0.14, 0.82);
      TEMP_TARGET.lerpVectors(ROBOT_TARGET_VEC, DEFAULT_TARGET_VEC, lookT);
      controls.target.copy(TEMP_TARGET);

      const nextFov = 38 + (32 - 38) * THREE.MathUtils.smoothstep(eased, 0, 0.55);
      if (Math.abs(cam.fov - nextFov) > 0.01) {
        cam.fov = nextFov;
        cam.updateProjectionMatrix();
      }
      controls.update();
      return;
    }

    const targetFov = dockedSection === 'projects' ? 52 : 32;
    if (Math.abs(cam.fov - targetFov) > 0.02) {
      cam.fov = THREE.MathUtils.damp(cam.fov, targetFov, 5.5, dt);
      cam.updateProjectionMatrix();
    }

    if (dockCurve.current && dockProgress.current < 1) {
      dockProgress.current = Math.min(1, dockProgress.current + dt / dockDuration.current);
      const eased = quinticSmootherstep(dockProgress.current);
      dockCurve.current.getPoint(eased, TEMP_POS);
      cam.position.copy(TEMP_POS);

      const lookT = Math.min(1, eased * 1.45);
      TEMP_TARGET.lerpVectors(dockStartTarget.current, desiredTarget.current, lookT);
      controls.target.copy(TEMP_TARGET);
      controls.update();

      if (dockProgress.current >= 1) {
        dockCurve.current = null;
      }
      return;
    }

    if (isLerping.current) {
      const step = 1 - Math.exp(-6.2 * dt);
      cam.position.lerp(desiredPos.current, step);
      controls.target.lerp(desiredTarget.current, step);
      controls.update();

      const posDist = cam.position.distanceTo(desiredPos.current);
      const targetDist = controls.target.distanceTo(desiredTarget.current);
      if (posDist < 0.02 && targetDist < 0.02) {
        cam.position.copy(desiredPos.current);
        controls.target.copy(desiredTarget.current);
        controls.update();
        isLerping.current = false;
      }
    } else if (dockedSection === null) {
      if (cam.position.x > 9.8) cam.position.x = 9.8;
      if (cam.position.z > 10.2) cam.position.z = 10.2;
    }
  });

  const canOrbit =
    dockedSection === null && (introStage === 'settled' || introStage === 'hero');

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.065}
      rotateSpeed={0.65}
      zoomSpeed={0.75}
      enabled={canOrbit}
      minDistance={dockedSection === null && introStage !== 'waiting' && introStage !== 'pullout' ? 7.0 : 0.4}
      maxDistance={16.5}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={dockedSection === null && introStage === 'settled' ? Math.PI * 0.43 : Math.PI * 0.65}
      minAzimuthAngle={dockedSection === null && introStage === 'settled' ? -0.28 : -Math.PI}
      maxAzimuthAngle={dockedSection === null && introStage === 'settled' ? 1.38 : Math.PI}
      onStart={() => {
        isLerping.current = false;
        dockCurve.current = null;
        onUserDrag?.();
      }}
    />
  );
}
