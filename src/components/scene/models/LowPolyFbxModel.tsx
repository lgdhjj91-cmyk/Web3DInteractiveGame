import { useLoader } from "@react-three/fiber";
import { Component, useMemo, type ReactNode } from "react";
import { Box3, Color, Material, Mesh, Object3D, type MeshStandardMaterial } from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { cloneFbxModel, disableMissingFbxVertexColors, keepNamedFbxMeshes, poseStickmanArmsDown } from "./fbxMeshFilter";

type LowPolyFbxModelProps = {
  url: string;
  fallback: ReactNode;
  pastelTint?: string;
  tintStrength?: number;
  alignBottomToGround?: boolean;
  centerOnOrigin?: boolean;
  includeMeshNames?: readonly string[];
};

type BoundaryProps = {
  fallback: ReactNode;
  resetKey: string;
  children: ReactNode;
};

type BoundaryState = {
  hasError: boolean;
};

class FbxModelErrorBoundary extends Component<BoundaryProps, BoundaryState> {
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

export function LowPolyFbxModel({
  url,
  fallback,
  pastelTint = "#f7efe5",
  tintStrength = 0.1,
  alignBottomToGround = false,
  centerOnOrigin = false,
  includeMeshNames,
}: LowPolyFbxModelProps) {
  return (
    <FbxModelErrorBoundary fallback={fallback} resetKey={url}>
      <LoadedFbxModel
        url={url}
        pastelTint={pastelTint}
        tintStrength={tintStrength}
        alignBottomToGround={alignBottomToGround}
        centerOnOrigin={centerOnOrigin}
        includeMeshNames={includeMeshNames}
      />
    </FbxModelErrorBoundary>
  );
}

function LoadedFbxModel({
  url,
  pastelTint,
  tintStrength,
  alignBottomToGround,
  centerOnOrigin,
  includeMeshNames,
}: {
  url: string;
  pastelTint: string;
  tintStrength: number;
  alignBottomToGround: boolean;
  centerOnOrigin: boolean;
  includeMeshNames?: readonly string[];
}) {
  const scene = useLoader(FBXLoader, url);

  const model = useMemo(() => {
    const cloned = cloneFbxModel(scene);
    if (includeMeshNames) {
      keepNamedFbxMeshes(cloned, includeMeshNames);
    }
    softenModelMaterials(cloned, pastelTint, tintStrength);
    if (includeMeshNames) {
      disableMissingFbxVertexColors(cloned);
      poseStickmanArmsDown(cloned);
    }
    if (alignBottomToGround || centerOnOrigin) {
      cloned.updateMatrixWorld(true);
      const bounds = new Box3().setFromObject(cloned);
      if (centerOnOrigin) {
        const center = bounds.getCenter(new Object3D().position);
        cloned.position.x -= center.x;
        cloned.position.z -= center.z;
      }
      cloned.position.y -= bounds.min.y;
    }
    return cloned;
  }, [alignBottomToGround, centerOnOrigin, includeMeshNames, pastelTint, scene, tintStrength]);

  return <primitive object={model} dispose={null} />;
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

  if ("opacity" in maybeStandard && (maybeStandard.opacity ?? 1) < 0.05) {
    maybeStandard.opacity = 1;
  }

  if ("transparent" in maybeStandard && maybeStandard.opacity >= 1) {
    maybeStandard.transparent = false;
  }

  maybeStandard.flatShading = true;
  maybeStandard.needsUpdate = true;
  return maybeStandard;
}
