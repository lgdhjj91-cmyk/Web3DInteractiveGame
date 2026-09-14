import { Suspense, useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Box3, Vector3, type Group } from "three";
import { TownAssetModel } from "../components/scene/models/WorldModels";
import type { AssetId } from "../data/assets";

export type ThumbnailItem = { id: string; assetId: AssetId; metadata: Record<string, unknown> };
export const shopThumbnails = new Map<string, string>();

export function ShopThumbnails({ item, onReady }: { item?: ThumbnailItem; onReady: (id: string, image: string) => void }) {
  return <div className="shop-thumbnail-renderer" aria-hidden="true">
    <Canvas frameloop="demand" dpr={1} gl={{ preserveDrawingBuffer: true, alpha: false }} camera={{ fov: 35, near: 0.001, far: 10000 }}>
      <color attach="background" args={["#eaf0e3"]} />
      <ambientLight intensity={1.8} /><directionalLight position={[4, 8, 6]} intensity={2.5} />
      <Suspense fallback={null}>{item ? <Capture key={item.id} item={item} onReady={onReady} /> : null}</Suspense>
    </Canvas>
  </div>;
}
function Capture({ item, onReady }: { item: ThumbnailItem; onReady: (id: string, image: string) => void }) {
  const ref = useRef<Group>(null);
  const { camera, scene, gl, invalidate } = useThree();
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      if (!ref.current) return;
      ref.current.updateWorldMatrix(true, true);
      const box = new Box3().setFromObject(ref.current);
      if (box.isEmpty()) { onReady(item.id, ""); return; }
      const center = box.getCenter(new Vector3());
      const radius = box.getSize(new Vector3()).length() / 2;
      camera.position.copy(center).add(new Vector3(1, 0.8, 1.2).normalize().multiplyScalar(Math.max(radius, 0.01) * 3.7));
      camera.lookAt(center);
      camera.updateMatrixWorld();
      invalidate();
      second = requestAnimationFrame(() => {
        gl.render(scene, camera);
        onReady(item.id, gl.domElement.toDataURL("image/webp", 0.85));
      });
    });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, [camera, gl, invalidate, item.id, onReady, scene]);
  return <group ref={ref}><TownAssetModel assetId={item.assetId} metadata={item.metadata} /></group>;
}
