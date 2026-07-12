import { useGLTF } from "@react-three/drei";
import { Component, useMemo, type ReactNode } from "react";
import { Box3, Color, Material, Mesh, Object3D, Vector3, type MeshStandardMaterial } from "three";

type LowPolyModelProps = {
  url: string;
  fallback: ReactNode;
  pastelTint?: string;
  tintStrength?: number;
  alignBottomToGround?: boolean;
  centerOnGround?: boolean;
  removeMaterialGroups?: readonly string[];
};

type BoundaryProps = {
  fallback: ReactNode;
  resetKey: string;
  children: ReactNode;
};

type BoundaryState = {
  hasError: boolean;
};

const EMPTY_MATERIAL_GROUPS: readonly string[] = [];

export class ModelErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(previousProps: BoundaryProps) {
    if (previousProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export function LowPolyModel({
  url,
  fallback,
  pastelTint = "#f7efe5",
  tintStrength = 0.18,
  alignBottomToGround = false,
  centerOnGround = false,
  removeMaterialGroups = EMPTY_MATERIAL_GROUPS,
}: LowPolyModelProps) {
  return (
    <ModelErrorBoundary fallback={fallback} resetKey={url}>
      <LoadedModel
        url={url}
        pastelTint={pastelTint}
        tintStrength={tintStrength}
        alignBottomToGround={alignBottomToGround}
        centerOnGround={centerOnGround}
        removeMaterialGroups={removeMaterialGroups}
      />
    </ModelErrorBoundary>
  );
}

function LoadedModel({
  url,
  pastelTint,
  tintStrength,
  alignBottomToGround,
  centerOnGround,
  removeMaterialGroups,
}: {
  url: string;
  pastelTint: string;
  tintStrength: number;
  alignBottomToGround: boolean;
  centerOnGround: boolean;
  removeMaterialGroups: readonly string[];
}) {
  const { scene } = useGLTF(url);

  const model = useMemo(() => {
    const cloned = scene.clone(true);
    removeGroupedMaterialMeshes(cloned, removeMaterialGroups);
    softenModelMaterials(cloned, pastelTint, tintStrength);
    if (alignBottomToGround || centerOnGround) {
      cloned.updateMatrixWorld(true);
      const bounds = new Box3().setFromObject(cloned);
      if (centerOnGround) {
        const center = bounds.getCenter(new Vector3());
        cloned.position.x -= center.x;
        cloned.position.z -= center.z;
      }
      cloned.position.y -= bounds.min.y;
    }
    return cloned;
  }, [alignBottomToGround, centerOnGround, pastelTint, removeMaterialGroups, scene, tintStrength]);

  return <primitive object={model} dispose={null} />;
}

function removeGroupedMaterialMeshes(root: Object3D, materialNames: readonly string[]) {
  if (materialNames.length === 0) {
    return;
  }

  const names = new Set(materialNames);
  const hiddenBases = new Set<string>();
  root.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }

    const materials = Array.isArray(object.material) ? object.material : [object.material];
    if (materials.some((material) => names.has(material.name))) {
      hiddenBases.add(object.name.replace(/_\d+$/, ""));
    }
  });

  const removable: Object3D[] = [];
  root.traverse((object) => {
    if (object instanceof Mesh && hiddenBases.has(object.name.replace(/_\d+$/, ""))) {
      removable.push(object);
    }
  });

  for (const object of removable) {
    object.removeFromParent();
  }
}

function softenModelMaterials(root: Object3D, pastelTint: string, tintStrength: number) {
  const tint = new Color(pastelTint);

  root.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }

    object.castShadow = false;
    object.receiveShadow = false;

    const materials = Array.isArray(object.material) ? object.material : [object.material];
    const softened = materials.map((material) => softenMaterial(material, tint, tintStrength));
    object.material = Array.isArray(object.material) ? softened : softened[0];
  });
}

function softenMaterial(material: Material, tint: Color, tintStrength: number) {
  const cloned = material.clone();
  const maybeStandard = cloned as MeshStandardMaterial;

  if (maybeStandard.color) {
    maybeStandard.color.lerp(tint, tintStrength);
  }

  if ("roughness" in maybeStandard) {
    maybeStandard.roughness = Math.max(maybeStandard.roughness ?? 0.75, 0.88);
  }

  if ("metalness" in maybeStandard) {
    maybeStandard.metalness = 0;
  }

  maybeStandard.flatShading = true;
  maybeStandard.needsUpdate = true;
  return maybeStandard;
}
