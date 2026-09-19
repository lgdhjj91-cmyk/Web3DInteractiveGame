export type Vec3 = [number, number, number];

export type ModalContent = {
  title: string;
  body: string;
  actionLabel?: string;
  variant?:
    | "default"
    | "ticTacToe"
    | "animal"
    | "gallery"
    | "photoFrame"
    | "wallFrame"
    | "computerBookmarks"
    | "whiteboardMemo"
    | "bedSleep"
    | "stickerAlbum"
    | "dailyMail"
    | "dailyQuote"
    | "eventBoard"
    | "campfire"
    | "skyCourier"
    | "piano"
    | "townService"
    | "townPassport"
    | "concertVisit";
};
