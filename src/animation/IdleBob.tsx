import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import type { Group } from "three";

export function IdleBob({ children, seed = 0, intensity = 1 }: { children: ReactNode; seed?: number; intensity?: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    const time = clock.elapsedTime + seed;
    group.position.y = Math.sin(time * 1.65) * 0.045 * intensity;
    group.rotation.y = Math.sin(time * 0.48) * 0.075 * intensity;
    group.rotation.z = Math.sin(time * 1.1) * 0.015 * intensity;
  });
  return <group ref={ref}>{children}</group>;
}

