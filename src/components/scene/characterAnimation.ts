export type CharacterAnimationState = "idle" | "walk" | "run" | "jump";

type CharacterAnimationInput = {
  isGrounded: boolean;
  isMoving: boolean;
  isSprinting: boolean;
};

export function getCharacterAnimationState({ isGrounded, isMoving, isSprinting }: CharacterAnimationInput): CharacterAnimationState {
  if (!isGrounded) return "jump";
  if (!isMoving) return "idle";
  return isSprinting ? "run" : "walk";
}
