export type Vec3 = [number, number, number];

export type ModalContent = {
  title: string;
  body: string;
  actionLabel?: string;
  variant?: "default" | "ticTacToe" | "animal";
};
