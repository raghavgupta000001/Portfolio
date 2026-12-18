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
  onDockSettledChange?: (settledSection: SectionId | null) => void;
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
const TEMP_UP = new THREE.Vector3();
const LOOK_MAT = new THREE.Matrix4();
const ROBOT_TARGET_VEC = new THREE.Vector3(...INTRO_ROBOT_CAMERA.target);
const DEFAULT_TARGET_VEC = new THREE.Vector3(...DEFAULT_ROOM_CAMERA.target);

function getTransitionWaypoints(
  from: SectionId | null,
  to: SectionId | null,
  startPos: THREE.Vector3,
  endPos: THREE.Vector3
): { points: THREE.Vector3[]; duration: number; useCurve: boolean } {
  if (from === 'experience' && to === 'experience') {
    return { points: [startPos, endPos], duration: 0.55, useCurve: false };
  }

  // Idle <-> Docked
  if (from === null && to === 'projects') {
    return {
      points: [
        startPos,
        new THREE.Vector3(5.1, 4.4, 2.2),
        new THREE.Vector3(2.2, 2.95, -0.75),
        endPos,
      ],
      duration: 1.55,
      useCurve: true,
    };
  }
  if (from === 'projects' && to === null) {
    return {
      points: [
        startPos,
        new THREE.Vector3(2.35, 3.0, -0.75),
        new THREE.Vector3(5.2, 4.6, 2.5),
        endPos,
      ],
      duration: 1.55,
      useCurve: true,
    };
  }

  if (from === null && to === 'about') {
    return {
      points: [
        startPos,
        new THREE.Vector3(3.6, 5.5, 3.4),
        new THREE.Vector3(0.65, 5.35, 0.95),
        endPos,
      ],
      duration: 1.55,
      useCurve: true,
    };
  }
  if (from === 'about' && to === null) {
    return {
      points: [
        startPos,
        new THREE.Vector3(0.65, 5.35, 0.95),
        new THREE.Vector3(3.6, 5.5, 3.4),
        endPos,
      ],
      duration: 1.55,
      useCurve: true,
    };
  }

  if (from === null && to === 'contact') {
    return {
      points: [
        startPos,
        new THREE.Vector3(4.8, 5.75, 3.75),
        new THREE.Vector3(2.75, 4.35, 1.25),
        endPos,
      ],
      duration: 1.55,
      useCurve: true,
    };
  }
  if (from === 'contact' && to === null) {
    return {
      points: [
        startPos,
        new THREE.Vector3(2.75, 4.35, 1.25),
        new THREE.Vector3(4.8, 5.75, 3.75),
        endPos,
      ],
      duration: 1.55,
      useCurve: true,
    };
  }

  if ((from === null && to === 'experience') || (from === 'experience' && to === null)) {
    return {
      points: [startPos, new THREE.Vector3(5.6, 5.1, 1.8), endPos],
      duration: 1.35,
      useCurve: true,
    };
  }

  // Docked <-> Docked obstacle-clearing routes
  if ((from === 'projects' && to === 'about') || (from === 'about' && to === 'projects')) {
    return {
      points: [startPos, new THREE.Vector3(1.75, 3.55, -0.35), endPos],
      duration: 1.45,
      useCurve: true,
    };
  }

  if ((from === 'about' && to === 'contact') || (from === 'contact' && to === 'about')) {
    const mid = [new THREE.Vector3(0.95, 4.65, -0.15), new THREE.Vector3(2.05, 4.15, 0.25)];
    if (from === 'contact') mid.reverse();
    return {
      points: [startPos, ...mid, endPos],
      duration: 1.55,
      useCurve: true,
    };
  }

  if ((from === 'projects' && to === 'contact') || (from === 'contact' && to === 'projects')) {
    const mid = [new THREE.Vector3(1.25, 3.95, -0.25), new THREE.Vector3(2.05, 3.95, 0.15)];
    if (from === 'contact') mid.reverse();
    return {
      points: [startPos, ...mid, endPos],
      duration: 1.5,
      useCurve: true,
    };
  }

  if ((from === 'projects' && to === 'experience') || (from === 'experience' && to === 'projects')) {
    return {
      points: [startPos, new THREE.Vector3(2.2, 3.75, -1.65), endPos],
      duration: 1.45,
      useCurve: true,
    };
  }

  if ((from === 'about' && to === 'experience') || (from === 'experience' && to === 'about')) {
    return {
      points: [startPos, new THREE.Vector3(2.1, 3.95, -1.75), endPos],
      duration: 1.45,
      useCurve: true,
    };
  }

  if ((from === 'contact' && to === 'experience') || (from === 'experience' && to === 'contact')) {
    return {
      points: [startPos, new THREE.Vector3(3.6, 4.35, -1.05), endPos],
      duration: 1.45,
      useCurve: true,
    };
  }

  return { points: [startPos, endPos], duration: 1.25, useCurve: false };
}

export function CameraRig({
  introStage,
  dockedSection,
  activeBadgeIndex,
  badgeCount,
  onDockSettledChange,
  onUserDrag,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.position));
  const desiredTarget = useRef(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.target));
  const desiredUp = useRef(new THREE.Vector3(0, 1, 0));
  const desiredFov = useRef(DEFAULT_ROOM_CAMERA.fov ?? 32);

  // Live tracked lookAt target & transition endpoints
  const liveTarget = useRef(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.target));
  const startPos = useRef(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.position));
  const startTarget = useRef(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.target));
  const startUp = useRef(new THREE.Vector3(0, 1, 0));
  const startFov = useRef(DEFAULT_ROOM_CAMERA.fov ?? 32);

  // Intro pullout state (robot CRT -> full 3D room)
  const pulloutProgress = useRef(0);
  const prevIntroStage = useRef<IntroStage>(introStage);
  const didInitIdleCamera = useRef(false);

  // Multi-path transition state
  const dockCurve = useRef<THREE.CatmullRomCurve3 | null>(null);
  const dockProgress = useRef(1);
  const dockDuration = useRef(1.5);
  const isTransitioning = useRef(false);
  const settledNotified = useRef<SectionId | null>(null);
  const prevDockedSection = useRef<SectionId | null>(dockedSection);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;

    if (introStage === 'waiting') {
      didInitIdleCamera.current = false;
      cam.position.set(...INTRO_ROBOT_CAMERA.position);
      cam.up.set(0, 1, 0);
      cam.fov = INTRO_ROBOT_CAMERA.fov ?? 38;
      cam.updateProjectionMatrix();
      liveTarget.current.set(...INTRO_ROBOT_CAMERA.target);
      if (controlsRef.current) {
        controlsRef.current.target.copy(liveTarget.current);
        controlsRef.current.update();
      }
      isTransitioning.current = false;
      prevIntroStage.current = introStage;
      return;
    }

    if (introStage === 'pullout' && prevIntroStage.current !== 'pullout') {
      didInitIdleCamera.current = true;
      pulloutProgress.current = 0;
      isTransitioning.current = false;
      prevIntroStage.current = introStage;
      return;
    }

    if (
      (introStage === 'hero' || introStage === 'settled') &&
      (prevIntroStage.current === 'waiting' || !didInitIdleCamera.current)
    ) {
      cam.position.set(...DEFAULT_ROOM_CAMERA.position);
      cam.up.set(0, 1, 0);
      cam.fov = DEFAULT_ROOM_CAMERA.fov ?? 32;
      cam.updateProjectionMatrix();
      liveTarget.current.set(...DEFAULT_ROOM_CAMERA.target);
      if (controlsRef.current) {
        didInitIdleCamera.current = true;
        controlsRef.current.target.copy(liveTarget.current);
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

    const fromSection = prevDockedSection.current;
    const cam = camera as THREE.PerspectiveCamera;

    if (fromSection !== dockedSection && settledNotified.current !== null) {
      settledNotified.current = null;
      onDockSettledChange?.(null);
    }

    let nextPose = DEFAULT_ROOM_CAMERA;
    if (dockedSection === 'experience') {
      nextPose = getExperienceBadgeCamera(activeBadgeIndex, badgeCount);
    } else if (dockedSection) {
      const hotspot = ROOM_HOTSPOTS.find((h) => h.section === dockedSection);
      if (hotspot) nextPose = hotspot.camera;
    }

    const currentStartPos = cam.position.clone();
    const currentStartTarget =
      fromSection === null && controlsRef.current
        ? controlsRef.current.target.clone()
        : liveTarget.current.clone();

    // Only skip transition on very first mount when staying at Idle
    if (fromSection === null && dockedSection === null && currentStartPos.distanceTo(new THREE.Vector3(...DEFAULT_ROOM_CAMERA.position)) < 0.1) {
      prevDockedSection.current = dockedSection;
      return;
    }

    startPos.current.copy(currentStartPos);
    startTarget.current.copy(currentStartTarget);
    startUp.current.copy(cam.up).normalize();
    startFov.current = cam.fov;

    desiredPos.current.set(...nextPose.position);
    desiredTarget.current.set(...nextPose.target);
    desiredUp.current.set(...(nextPose.up ?? [0, 1, 0])).normalize();
    desiredFov.current = nextPose.fov ?? 32;

    const route = getTransitionWaypoints(
      fromSection,
      dockedSection,
      currentStartPos,
      desiredPos.current.clone()
    );

    dockCurve.current = route.useCurve
      ? new THREE.CatmullRomCurve3(route.points, false, 'centripetal')
      : null;
    dockProgress.current = 0;
    dockDuration.current = route.duration;
    isTransitioning.current = true;
    prevDockedSection.current = dockedSection;
  }, [dockedSection, activeBadgeIndex, badgeCount, introStage, camera, onDockSettledChange]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    const cam = camera as THREE.PerspectiveCamera;
    if (!controls) return;

    const dt = Math.min(delta, 0.1);

    if (introStage === 'waiting') {
      cam.position.set(...INTRO_ROBOT_CAMERA.position);
      cam.up.set(0, 1, 0);
      controls.target.set(...INTRO_ROBOT_CAMERA.target);
      controls.update();
      return;
    }

    if (introStage === 'pullout') {
      pulloutProgress.current = Math.min(1, pulloutProgress.current + dt / 2.65);
      const pullRatio = THREE.MathUtils.clamp((pulloutProgress.current - 0.14) / 0.86, 0, 1);
      const eased = cubicEaseInOut(pullRatio);

      INTRO_CURVE.getPoint(eased, TEMP_POS);
      cam.position.copy(TEMP_POS);
      cam.up.set(0, 1, 0);

      const lookT = THREE.MathUtils.smoothstep(eased, 0.14, 0.82);
      TEMP_TARGET.lerpVectors(ROBOT_TARGET_VEC, DEFAULT_TARGET_VEC, lookT);
      liveTarget.current.copy(TEMP_TARGET);
      controls.target.copy(TEMP_TARGET);

      const nextFov = 38 + (32 - 38) * THREE.MathUtils.smoothstep(eased, 0, 0.55);
      if (Math.abs(cam.fov - nextFov) > 0.01) {
        cam.fov = nextFov;
        cam.updateProjectionMatrix();
      }
      controls.update();
      return;
    }

    if (isTransitioning.current) {
      dockProgress.current = Math.min(1, dockProgress.current + dt / dockDuration.current);
      const eased = quinticSmootherstep(dockProgress.current);

      if (dockCurve.current) {
        dockCurve.current.getPoint(eased, TEMP_POS);
      } else {
        TEMP_POS.lerpVectors(startPos.current, desiredPos.current, eased);
      }
      cam.position.copy(TEMP_POS);

      const lookT = dockCurve.current
        ? THREE.MathUtils.smoothstep(eased, 0, 0.88)
        : eased;
      TEMP_TARGET.lerpVectors(startTarget.current, desiredTarget.current, lookT);
      liveTarget.current.copy(TEMP_TARGET);

      const upT = THREE.MathUtils.smoothstep(eased, 0.15, 0.96);
      TEMP_UP.lerpVectors(startUp.current, desiredUp.current, upT).normalize();
      cam.up.copy(TEMP_UP);

      const nextFov = startFov.current + (desiredFov.current - startFov.current) * eased;
      if (Math.abs(cam.fov - nextFov) > 0.01) {
        cam.fov = nextFov;
        cam.updateProjectionMatrix();
      }

      // Compute exact quaternion with arbitrary up vector (essential for overhead Phone 04 view)
      LOOK_MAT.lookAt(cam.position, TEMP_TARGET, TEMP_UP);
      cam.quaternion.setFromRotationMatrix(LOOK_MAT);

      if (dockProgress.current >= 1) {
        cam.position.copy(desiredPos.current);
        liveTarget.current.copy(desiredTarget.current);
        cam.up.copy(desiredUp.current);
        cam.fov = desiredFov.current;
        cam.updateProjectionMatrix();
        LOOK_MAT.lookAt(cam.position, liveTarget.current, cam.up);
        cam.quaternion.setFromRotationMatrix(LOOK_MAT);

        dockCurve.current = null;
        isTransitioning.current = false;

        if (dockedSection === null) {
          cam.up.set(0, 1, 0);
          controls.target.copy(desiredTarget.current);
          controls.update();
          if (settledNotified.current !== null) {
            settledNotified.current = null;
            onDockSettledChange?.(null);
          }
        } else if (settledNotified.current !== dockedSection) {
          settledNotified.current = dockedSection;
          onDockSettledChange?.(dockedSection);
        }
      }
      return;
    }

    // Hold exact docked pose when settled in a device view
    if (dockedSection !== null) {
      cam.position.copy(desiredPos.current);
      cam.up.copy(desiredUp.current);
      LOOK_MAT.lookAt(cam.position, desiredTarget.current, desiredUp.current);
      cam.quaternion.setFromRotationMatrix(LOOK_MAT);
      return;
    }

    if (
      !didInitIdleCamera.current &&
      dockedSection === null &&
      !isTransitioning.current &&
      (introStage === 'hero' || introStage === 'settled')
    ) {
      didInitIdleCamera.current = true;
      cam.position.set(...DEFAULT_ROOM_CAMERA.position);
      cam.up.set(0, 1, 0);
      cam.fov = DEFAULT_ROOM_CAMERA.fov ?? 32;
      cam.updateProjectionMatrix();
      liveTarget.current.set(...DEFAULT_ROOM_CAMERA.target);
      controls.target.copy(liveTarget.current);
      controls.update();
      return;
    }

    // Clamp user OrbitControls inside idle room bounds
    if (cam.position.x > 9.8) cam.position.x = 9.8;
    if (cam.position.z > 10.2) cam.position.z = 10.2;
    liveTarget.current.copy(controls.target);
  });

  const canOrbit =
    dockedSection === null &&
    !isTransitioning.current &&
    (introStage === 'settled' || introStage === 'hero');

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
      minDistance={
        dockedSection === null && introStage !== 'waiting' && introStage !== 'pullout' ? 7.0 : 0.4
      }
      maxDistance={16.5}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={
        dockedSection === null && introStage === 'settled' ? Math.PI * 0.43 : Math.PI * 0.65
      }
      minAzimuthAngle={dockedSection === null && introStage === 'settled' ? -0.28 : -Math.PI}
      maxAzimuthAngle={dockedSection === null && introStage === 'settled' ? 1.38 : Math.PI}
      onStart={() => {
        isTransitioning.current = false;
        dockCurve.current = null;
        onUserDrag?.();
      }}
    />
  );
}
