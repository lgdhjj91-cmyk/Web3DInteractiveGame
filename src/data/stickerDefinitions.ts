export type StickerSetId = "nature" | "town" | "animal" | "rare" | "special";
export type StickerRarity = "common" | "uncommon" | "rare";

export type StickerUnlockEvent = {
  type:
    | "COLLECT_HIDDEN_STAR"
    | "VISIT_SCENE"
    | "COLLECT_DAILY_COIN_SET"
    | "OPEN_HOTSPOT"
    | "DISCOVER_LANDMARK"
    | "FRIENDSHIP_LEVEL"
    | "SELECT_CHARACTER"
    | "COMPLETE_SET";
  id: string;
  level?: number;
};

export type StickerDefinition = {
  id: string;
  name: string;
  setId: StickerSetId;
  rarity: StickerRarity;
  imageSrc: string;
  description: string;
  unlockHint: string;
  unlockEvent: StickerUnlockEvent;
  rewardWhenCollected?: string;
};

export type StickerSetDefinition = {
  id: StickerSetId;
  name: string;
  size: number;
  completionReward: { type: "coins" | "unlock"; amount?: number; id?: string; label: string };
};

export const stickerSets: StickerSetDefinition[] = [
  { id: "nature", name: "Nature", size: 6, completionReward: { type: "coins", amount: 3, label: "+3 coins" } },
  { id: "town", name: "Town", size: 6, completionReward: { type: "unlock", id: "deco-pastel-bench", label: "Pastel bench" } },
  { id: "animal", name: "Animal", size: 7, completionReward: { type: "unlock", id: "deco-animal-statue", label: "Animal statue" } },
  { id: "rare", name: "Rare", size: 3, completionReward: { type: "unlock", id: "frame-starlight", label: "Starlight frame" } },
  { id: "special", name: "Barnyard Magic", size: 4, completionReward: { type: "coins", amount: 5, label: "+5 coins" } },
];

function sticker(
  id: string,
  name: string,
  setId: StickerSetId,
  rarity: StickerRarity,
  description: string,
  unlockHint: string,
  unlockEvent: StickerUnlockEvent
): StickerDefinition {
  return {
    id,
    name,
    setId,
    rarity,
    imageSrc: `/stickers/${id}.webp`,
    description,
    unlockHint,
    unlockEvent,
  };
}

export const stickerDefinitions: StickerDefinition[] = [
  sticker("sticker-nature-leaf", "Mint Leaf", "nature", "common", "A soft leaf from the camp trail.", "Find the hidden star near the camp trail.", { type: "COLLECT_HIDDEN_STAR", id: "camp-hidden-star-a" }),
  sticker("sticker-nature-mushroom", "Button Mushroom", "nature", "common", "A tiny mushroom with a rosy cap.", "Find the hidden star tucked behind the camp props.", { type: "COLLECT_HIDDEN_STAR", id: "camp-hidden-star-b" }),
  sticker("sticker-nature-sun", "Pocket Sun", "nature", "uncommon", "A warm piece of afternoon light.", "Find the hidden star deeper in the camp woods.", { type: "COLLECT_HIDDEN_STAR", id: "camp-hidden-star-c" }),
  sticker("sticker-nature-cloud", "Sleepy Cloud", "nature", "common", "A cloud drifting over the plaza.", "Enter Cozy Camp from the town trail.", { type: "VISIT_SCENE", id: "campArea" }),
  sticker("sticker-nature-flower", "Meadow Bloom", "nature", "common", "A flower from the quiet meadow.", "Collect all five daily coins in one day.", { type: "COLLECT_DAILY_COIN_SET", id: "all-five" }),
  sticker("sticker-nature-moon", "Camp Moon", "nature", "uncommon", "A small moon for late camp visits.", "Visit Cozy Camp and interact with the campfire.", { type: "OPEN_HOTSPOT", id: "camp-fireplace" }),
  sticker("sticker-town-fountain", "Plaza Fountain", "town", "common", "The sparkling center of town.", "Walk close to the fountain in the central plaza.", { type: "DISCOVER_LANDMARK", id: "fountain" }),
  sticker("sticker-town-tent", "Welcome Tent", "town", "common", "A bright tent for events and crafts.", "Walk up to the Welcome Tent entrance.", { type: "DISCOVER_LANDMARK", id: "welcome-tent" }),
  sticker("sticker-town-shop", "Collab Shop", "town", "common", "A cheerful little market stop.", "Walk close to the Collab Shop in the market.", { type: "DISCOVER_LANDMARK", id: "collab-shop" }),
  sticker("sticker-town-bench", "Cozy Bench", "town", "common", "The best place to pause and look around.", "Find either cozy bench beside the plaza fountain.", { type: "DISCOVER_LANDMARK", id: "cozy-bench" }),
  sticker("sticker-town-lantern", "Town Lantern", "town", "uncommon", "A lantern that makes every path friendly.", "Walk close to a lantern in the central plaza.", { type: "DISCOVER_LANDMARK", id: "town-lantern" }),
  sticker("sticker-town-windmill", "Pastel Windmill", "town", "uncommon", "Its slow blades greet the breeze.", "Explore the village path and reach the windmill.", { type: "DISCOVER_LANDMARK", id: "pastel-windmill" }),
  sticker("sticker-animal-cow", "Mallow", "animal", "uncommon", "The plaza's gentle cow guide.", "Reach friendship level 3 with Mallow the cow.", { type: "FRIENDSHIP_LEVEL", id: "animal-cow", level: 3 }),
  sticker("sticker-animal-sheep", "Puff", "animal", "uncommon", "A woolly keeper of hidden hints.", "Reach friendship level 3 with Puff the sheep.", { type: "FRIENDSHIP_LEVEL", id: "animal-sheep", level: 3 }),
  sticker("sticker-animal-pig", "Peaches", "animal", "uncommon", "A cheerful quest helper.", "Reach friendship level 3 with Peaches the pig.", { type: "FRIENDSHIP_LEVEL", id: "animal-pig", level: 3 }),
  sticker("sticker-animal-llama", "Lumi", "animal", "uncommon", "A tall friend with a good view.", "Reach friendship level 3 with Lumi the llama.", { type: "FRIENDSHIP_LEVEL", id: "animal-llama", level: 3 }),
  sticker("sticker-animal-chicken", "Clover", "animal", "uncommon", "The lucky little scout of the barn meadow.", "Reach friendship level 3 with Clover the chicken.", { type: "FRIENDSHIP_LEVEL", id: "animal-chicken", level: 3 }),
  sticker("sticker-animal-cat", "Guide Cat", "animal", "rare", "A visiting guide from another cozy town.", "Use the character switcher and play as Cat.", { type: "SELECT_CHARACTER", id: "cat" }),
  sticker("sticker-animal-bird", "Quote Bird", "animal", "rare", "A little bird carrying kind words.", "Open today's Notice Board in the plaza.", { type: "OPEN_HOTSPOT", id: "town-notice-board" }),
  sticker("sticker-rare-comet", "Pastel Comet", "rare", "rare", "A comet that only appears for patient explorers.", "Complete all six stickers in the Nature set.", { type: "COMPLETE_SET", id: "nature" }),
  sticker("sticker-rare-crown", "Tiny Crown", "rare", "rare", "A crown made for the coziest builder.", "Complete all six stickers in the Town set.", { type: "COMPLETE_SET", id: "town" }),
  sticker("sticker-rare-frame", "Starlight Frame", "rare", "rare", "A sparkling frame for a favorite photo.", "Complete all seven stickers in the Animal set.", { type: "COMPLETE_SET", id: "animal" }),
  sticker("sticker-special-leaf-crown", "Leaf Crown", "special", "rare", "A crown woven from every gentle camp discovery.", "Complete all six stickers in the Nature set.", { type: "COMPLETE_SET", id: "nature" }),
  sticker("sticker-special-plaza-seal", "Plaza Seal", "special", "rare", "A fountain badge for a true friend of the town.", "Complete all six stickers in the Town set.", { type: "COMPLETE_SET", id: "town" }),
  sticker("sticker-special-barn-badge", "Barn Badge", "special", "rare", "A warm barn emblem shared by the whole animal family.", "Complete all seven stickers in the Animal set.", { type: "COMPLETE_SET", id: "animal" }),
  sticker("sticker-special-starlight-ribbon", "Starlight Ribbon", "special", "rare", "A dreamy ribbon that glows after every rare discovery.", "Complete all three stickers in the Rare set.", { type: "COMPLETE_SET", id: "rare" }),
];

export const stickerDefinitionsById = Object.fromEntries(stickerDefinitions.map((item) => [item.id, item])) as Record<string, StickerDefinition>;
export const stickerSetsById = Object.fromEntries(stickerSets.map((item) => [item.id, item])) as Record<StickerSetId, StickerSetDefinition>;
export const hiddenStarStickerMap: Record<string, string> = Object.fromEntries(
  stickerDefinitions
    .filter((sticker) => sticker.unlockEvent.type === "COLLECT_HIDDEN_STAR")
    .map((sticker) => [sticker.unlockEvent.id, sticker.id])
);
