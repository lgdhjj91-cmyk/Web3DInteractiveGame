import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MathUtils, type Group } from "three";

export function InteractiveObjectWrapper({
  children,
  active = false,
  disabled = false,
  scaleFeedback = true,
  onInteract,
}: {
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
  scaleFeedback?: boolean;
  onInteract?: () => void;
}) {
  const groupRef = useRef<Group>(null);
  const canvas = useThree((state) => state.gl.domElement);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!hovered || disabled || !active) return;
    const previous = canvas.style.cursor;
    canvas.style.cursor = "pointer";
    return () => { canvas.style.cursor = previous; };
  }, [canvas, disabled, hovered, active]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const target = scaleFeedback && (hovered || active) ? 1.045 : 1;
    const scale = MathUtils.damp(group.scale.x, target, 10, delta);
    group.scale.setScalar(scale);
  });

  const stop = (event: { stopPropagation: () => void }) => event.stopPropagation();

  return (
    <group
      ref={groupRef}
      onPointerOver={(event) => { stop(event); if (!disabled) setHovered(true); }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => { stop(event); if (!disabled && active) onInteract?.(); }}
    >
      {children}
    </group>
  );
}
