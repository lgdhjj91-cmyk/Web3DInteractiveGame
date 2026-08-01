export type QuestEventType =
  | "TALK_TO_ANIMAL"
  | "VISIT_LOCATION"
  | "CREATE_MEMO"
  | "PLACE_ITEM"
  | "MOVE_ITEM"
  | "ENTER_ROOM"
  | "OPEN_GALLERY"
  | "COLLECT_STAR"
  | "PLACE_STICKER"
  | "COMPLETE_TOWN_SERVICE"
  | "COMPLETE_ANIMAL_ERRAND";

export type QuestDefinition = {
  id: string;
  title: string;
  description: string;
  eventType: QuestEventType;
  target: number;
  rewardCoins: number;
  metadata?: {
    id?: string;
  };
};

export const dailyQuestDefinitions: QuestDefinition[] = [
  {
    id: "talk-to-animals",
    title: "Animal Hello Tour",
    description: "Find 3 animals and talk to them.",
    eventType: "TALK_TO_ANIMAL",
    target: 3,
    rewardCoins: 1,
  },
  {
    id: "chicken-check-in",
    title: "Chicken Check-In",
    description: "Find Clover the chicken and say hello.",
    eventType: "TALK_TO_ANIMAL",
    target: 1,
    rewardCoins: 1,
    metadata: { id: "animal-chicken" },
  },
  {
    id: "town-helper-rounds",
    title: "Town Helper Rounds",
    description: "Complete 2 different town service tasks.",
    eventType: "COMPLETE_TOWN_SERVICE",
    target: 2,
    rewardCoins: 2,
  },
  {
    id: "station-check",
    title: "All Aboard Today",
    description: "Help Conductor Jun check a train route.",
    eventType: "COMPLETE_TOWN_SERVICE",
    target: 1,
    rewardCoins: 1,
    metadata: { id: "train" },
  },
  {
    id: "animal-delivery",
    title: "Friendly Delivery",
    description: "Finish and claim 1 animal errand.",
    eventType: "COMPLETE_ANIMAL_ERRAND",
    target: 1,
    rewardCoins: 2,
  },
  {
    id: "visit-printing-booth",
    title: "Print Booth Peek",
    description: "Visit the printing booth.",
    eventType: "VISIT_LOCATION",
    target: 1,
    rewardCoins: 1,
    metadata: { id: "printing_booth" },
  },
  {
    id: "create-memo",
    title: "Tiny Note",
    description: "Create 1 memo.",
    eventType: "CREATE_MEMO",
    target: 1,
    rewardCoins: 1,
  },
  {
    id: "visit-camp",
    title: "Camp Check-In",
    description: "Visit the camp.",
    eventType: "VISIT_LOCATION",
    target: 1,
    rewardCoins: 1,
    metadata: { id: "camp" },
  },
  {
    id: "enter-house",
    title: "Home Sweet Home",
    description: "Enter the house.",
    eventType: "ENTER_ROOM",
    target: 1,
    rewardCoins: 1,
    metadata: { id: "house" },
  },
  {
    id: "open-gallery",
    title: "Gallery Stroll",
    description: "Open the gallery.",
    eventType: "OPEN_GALLERY",
    target: 1,
    rewardCoins: 1,
  },
  {
    id: "place-decoration",
    title: "Decorator Spark",
    description: "Place 1 decoration.",
    eventType: "PLACE_ITEM",
    target: 1,
    rewardCoins: 1,
  },
  {
    id: "sticker-stylist",
    title: "Sticker Stylist",
    description: "Place 1 collected sticker in the world.",
    eventType: "PLACE_STICKER",
    target: 1,
    rewardCoins: 1,
  },
  {
    id: "move-decoration",
    title: "Room To Wiggle",
    description: "Move 1 placed item.",
    eventType: "MOVE_ITEM",
    target: 1,
    rewardCoins: 1,
  },
  {
    id: "collect-hidden-stars",
    title: "Star Finder",
    description: "Collect 3 hidden stars.",
    eventType: "COLLECT_STAR",
    target: 3,
    rewardCoins: 1,
  },
];

export const dailyQuestDefinitionsById = Object.fromEntries(dailyQuestDefinitions.map((quest) => [quest.id, quest]));
