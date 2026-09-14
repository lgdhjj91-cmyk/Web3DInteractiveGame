import { useAnimations, useFBX } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { Mesh, MeshStandardMaterial, SphereGeometry, Vector3, Matrix4, BufferGeometry, Line, LineBasicMaterial } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { CharacterAnimationState } from "../characterAnimation";
import { ModelErrorBoundary } from "./LowPolyModel";
import { shapeCatPoint } from "./catProportions";

const CAT_MODEL = "/models/cat-natural.fbx";
const COAT_COLORS: Record<string, string> = { Grey: "#d39b62", White: "#fff0d9", Pink: "#d58e94" };

export function CatPlayerModel({ animationState }: { animationState: CharacterAnimationState }) {
  return <ModelErrorBoundary resetKey={CAT_MODEL} fallback={null}><AnimatedCat animationState={animationState} /></ModelErrorBoundary>;
}

function AnimatedCat({ animationState }: { animationState: CharacterAnimationState }) {
  const source = useFBX(CAT_MODEL);
  const model = useMemo(() => {
    const cat = clone(source);
    cat.updateMatrixWorld(true);
    cat.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry = object.geometry.clone();
      const positions = object.geometry.attributes.position;
      const inverse = new Matrix4().copy(object.matrixWorld).invert();
      const point = new Vector3();
      for (let vertex = 0; vertex < positions.count; vertex++) {
        point.fromBufferAttribute(positions, vertex).applyMatrix4(object.matrixWorld);
        shapeCatPoint(point).applyMatrix4(inverse);
        positions.setXYZ(vertex, point.x, point.y, point.z);
      }
      object.geometry.computeVertexNormals();
      object.geometry.computeBoundingBox();
      object.geometry.computeBoundingSphere();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      object.material = materials.map((material) => new MeshStandardMaterial({
        color: COAT_COLORS[material.name] ?? "#343c44", roughness: 0.92,
      }));
    });
    // The source has no eyes. Attach them to the head so they follow its animation.
    const head = cat.getObjectByName("Bone003")!;
    cat.updateMatrixWorld(true);
    for (const side of [-1, 1]) {
      for (const [color, x, y, z, sx, sy, sz] of [
        ["#597b62", 291, 285, side * 27, 5, 18, 15],
        ["#20262a", 296, 285, side * 27, 3, 13, 10],
        ["#fff6df", 299, 291, side * 24, 2, 4, 4],
        ["#fff0d9", 303, 251, side * 17, 15, 14, 18],
      ] as const) {
        const eye = new Mesh(new SphereGeometry(1, 12, 8), new MeshStandardMaterial({ color, roughness: 0.55 }));
        eye.name = "cat-eye";
        eye.position.copy(shapeCatPoint(new Vector3(x, y, z)));
        eye.scale.set(sx, sy, sz);
        cat.add(eye);
        head.attach(eye);
      }
      for (const rise of [-5, 7]) {
        const whisker = new Line(new BufferGeometry().setFromPoints([
          shapeCatPoint(new Vector3(301, 255, side * 25)),
          shapeCatPoint(new Vector3(287, 255 + rise, side * 62)),
        ]), new LineBasicMaterial({ color: "#785b46" }));
        cat.add(whisker);
        head.attach(whisker);
      }
    }
    return cat;
  }, [source]);
  const { actions } = useAnimations(source.animations, model);
  useEffect(() => {
    const moving = animationState === "walk" || animationState === "run";
    const action = actions[moving ? "CatArmature|Walking" : "CatArmature|Idle"];
    if (!action) return;
    action.reset().setEffectiveTimeScale(animationState === "run" ? 1.7 : 1).fadeIn(0.18).play();
    return () => { action.fadeOut(0.18); };
  }, [actions, animationState]);
  useEffect(() => () => {
    model.traverse((object) => {
      if (object instanceof Mesh || object instanceof Line) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
        object.geometry.dispose();
      }
    });
  }, [model]);
  return <group rotation={[0, -Math.PI / 2, 0]} scale={0.0032} position={[0, 0.02, 0]}><primitive object={model} dispose={null} /></group>;
}

useFBX.preload(CAT_MODEL);
