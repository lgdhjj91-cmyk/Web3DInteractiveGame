import type { Vec3 } from "../types";

export type NpcUnlockReward = {
  level: 3 | 5;
  id: string;
  label: string;
};

export type NpcAnimalDefinition = {
  id: string;
  name: string;
  species: "cow" | "sheep" | "pig" | "llama" | "chicken";
  position: Vec3;
  linkedObjectId: string;
  role: string;
  defaultDialogues: string[];
  dailyDialoguePool: string[];
  friendshipLevelDialogues: Partial<Record<3 | 5, string[]>>;
  unlockRewards: NpcUnlockReward[];
};

export const npcAnimals: NpcAnimalDefinition[] = [
  {
    id: "animal-cow",
    name: "Mallow",
    species: "cow",
    position: [-34, 0.05, 24],
    linkedObjectId: "camp-cow",
    role: "Town guide",
    defaultDialogues: ["Moo! Follow the lanterns when you want to find the plaza."],
    dailyDialoguePool: ["A bench can make any corner feel cozy.", "The camp is especially pretty near sunset."],
    friendshipLevelDialogues: { 3: ["I saved a meadow sticker for you!"], 5: ["You always make this pasture feel brighter."] },
    unlockRewards: [{ level: 3, id: "sticker-animal-cow", label: "Mallow sticker" }],
  },
  {
    id: "animal-sheep",
    name: "Puff",
    species: "sheep",
    position: [-30.5, 0.05, 26],
    linkedObjectId: "camp-sheep",
    role: "Daily hint keeper",
    defaultDialogues: ["Baa! Hidden stickers like quiet corners."],
    dailyDialoguePool: ["Try looking behind the camp props.", "The sticker album remembers every find."],
    friendshipLevelDialogues: { 3: ["This woolly sticker belongs in your album."], 5: ["I knew you would become my favorite explorer."] },
    unlockRewards: [{ level: 3, id: "sticker-animal-sheep", label: "Puff sticker" }],
  },
  {
    id: "animal-pig",
    name: "Peaches",
    species: "pig",
    position: [-38.5, 0.05, 30],
    linkedObjectId: "camp-pig",
    role: "Quest helper",
    defaultDialogues: ["Oink! Your daily quest list always has something small to try."],
    dailyDialoguePool: ["Collecting a star still counts for your quests.", "Talk to each of us today for a friendly start."],
    friendshipLevelDialogues: { 3: ["A tiny Peaches sticker for a big friendship!"], 5: ["Your visits are the best part of my day."] },
    unlockRewards: [{ level: 3, id: "sticker-animal-pig", label: "Peaches sticker" }],
  },
  {
    id: "animal-llama",
    name: "Lumi",
    species: "llama",
    position: [-42, 0.05, 27],
    linkedObjectId: "camp-llama",
    role: "Quote collector",
    defaultDialogues: ["Hi! Small steps build cute worlds."],
    dailyDialoguePool: ["Decorate first, perfect later.", "A calm camera angle can turn a moment into a postcard."],
    friendshipLevelDialogues: { 3: ["You unlocked my tallest sticker!"], 5: ["The view is always better with a friend nearby."] },
    unlockRewards: [{ level: 3, id: "sticker-animal-llama", label: "Lumi sticker" }],
  },
  {
    id: "animal-chicken",
    name: "Clover",
    species: "chicken",
    position: [-34.5, 0.05, 32],
    linkedObjectId: "camp-chicken",
    role: "Barn scout",
    defaultDialogues: ["Cluck! I patrol the meadow for tiny bits of magic."],
    dailyDialoguePool: ["The best seeds hide near the barn path.", "I can wander far, but the barn is always home."],
    friendshipLevelDialogues: { 3: ["You found my lucky chicken sticker!"], 5: ["Cluck-cluck! You are part of the flock now."] },
    unlockRewards: [{ level: 3, id: "sticker-animal-chicken", label: "Clover sticker" }],
  },
];

export const npcAnimalsById = Object.fromEntries(npcAnimals.map((npc) => [npc.id, npc])) as Record<string, NpcAnimalDefinition>;
