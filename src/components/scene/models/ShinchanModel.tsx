import { useAnimations, useGLTF } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { LoopOnce, LoopRepeat, type Mesh } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { CHARACTER_VISUALS, SHINCHAN_MODEL_SCALE } from "../characterVisuals";
import type { CharacterAnimationState } from "../characterAnimation";

const SHINCHAN_MODEL = "/models/shinchan.glb";

export function ShinchanModel({ animationState }: { animationState: CharacterAnimationState }) {
  const { scene, animations } = useGLTF(SHINCHAN_MODEL);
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
  const { actions } = useAnimations(animations, clonedScene);

  useEffect(() => {
    const action = actions[animationState];
    if (!action) return;

    action.reset();
    action.clampWhenFinished = animationState === "jump";
    action.setLoop(animationState === "jump" ? LoopOnce : LoopRepeat, animationState === "jump" ? 1 : Infinity);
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

useGLTF.preload(SHINCHAN_MODEL);
