import { Html, useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type Mesh } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { CHARACTER_VISUALS, SHINCHAN_MODEL_SCALE } from "../characterVisuals";
import type { CharacterAnimationState } from "../characterAnimation";
import { GREETING_DURATION_MS } from "../shinchanActions";
import { ModelErrorBoundary } from "./LowPolyModel";
import { correctShinchanAnimationClips, getShinchanPlaybackConfig } from "./shinchanAnimation";
import {
  applyShinchanProceduralPose,
  captureShinchanSittingPose,
  resolveShinchanPoseBones,
  type ShinchanSittingPose,
} from "./shinchanProceduralPose";

const SHINCHAN_MODEL = "/models/shinchan.glb";

type ShinchanModelProps = {
  animationState: CharacterAnimationState;
  isGreeting: boolean;
  isSitting: boolean;
  onGreetingComplete: () => void;
};

type ShinchanVisualProps = Omit<ShinchanModelProps, "onGreetingComplete">;

export function ShinchanModel({ animationState, isGreeting, isSitting, onGreetingComplete }: ShinchanModelProps) {
  const [isReady, setIsReady] = useState(false);
  const markReady = useCallback(() => setIsReady(true), []);

  useEffect(() => {
    if (!isReady || !isGreeting) return;
    const timeoutId = window.setTimeout(onGreetingComplete, GREETING_DURATION_MS);
    return () => window.clearTimeout(timeoutId);
  }, [isGreeting, isReady, onGreetingComplete]);

  return (
    <>
      <ModelErrorBoundary fallback={<ShinchanFallback />} resetKey={SHINCHAN_MODEL}>
        <LoadedShinchanModel animationState={animationState} isGreeting={isGreeting} isSitting={isSitting} onReady={markReady} />
      </ModelErrorBoundary>
      {isReady && isGreeting ? (
        <Html position={[0, 1.65, 0]} center distanceFactor={8} wrapperClass="shinchan-greeting-anchor">
          <div className="shinchan-greeting-bubble" role="status">Hi!</div>
        </Html>
      ) : null}
    </>
  );
}

function LoadedShinchanModel({
  animationState,
  isGreeting,
  isSitting,
  onReady,
}: ShinchanVisualProps & { onReady: () => void }) {
  const { scene, animations } = useGLTF(SHINCHAN_MODEL);
  const correctedAnimations = useMemo(() => correctShinchanAnimationClips(animations), [animations]);
  const clonedScene = useMemo(() => {
    const cloned = clone(scene);
    cloned.traverse((object) => {
      if ((object as Mesh).isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    return cloned;
  }, [scene]);
  const { actions } = useAnimations(correctedAnimations, clonedScene);
  const poseBones = useMemo(() => resolveShinchanPoseBones(clonedScene), [clonedScene]);
  const sittingPoseRef = useRef<ShinchanSittingPose | null>(null);

  useEffect(onReady, [onReady]);

  useFrame((state) => {
    if (isSitting && !sittingPoseRef.current) {
      sittingPoseRef.current = captureShinchanSittingPose(poseBones);
    } else if (!isSitting) {
      sittingPoseRef.current = null;
    }
    applyShinchanProceduralPose(poseBones, isGreeting, isSitting, state.clock.elapsedTime, sittingPoseRef.current);
  });

  useEffect(() => {
    const action = actions[animationState];
    if (!action) return;
    const playback = getShinchanPlaybackConfig(animationState);

    action.reset();
    action.clampWhenFinished = playback.clampWhenFinished;
    action.setLoop(playback.loop, playback.repetitions);
    action.fadeIn(0.2).play();

    return () => {
      action.fadeOut(0.2);
    };
  }, [actions, animationState]);

  return (
    <group rotation={[0, CHARACTER_VISUALS.shinchan.forwardRotationY, 0]} scale={SHINCHAN_MODEL_SCALE}>
      <primitive object={clonedScene} />
    </group>
  );
}

function ShinchanFallback() {
  return (
    <group rotation={[0, CHARACTER_VISUALS.shinchan.forwardRotationY, 0]}>
      <mesh position={[0, 0.58, 0]}>
        <capsuleGeometry args={[0.28, 0.5, 4, 8]} />
        <meshStandardMaterial color="#e0443d" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 1.16, 0]}>
        <sphereGeometry args={[0.34, 12, 8]} />
        <meshStandardMaterial color="#f6c58f" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[-0.12, 1.22, 0.3]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#2f2524" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0.12, 1.22, 0.3]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#2f2524" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.48, 0.24, 0.34]} />
        <meshStandardMaterial color="#ffe66f" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

useGLTF.preload(SHINCHAN_MODEL);
