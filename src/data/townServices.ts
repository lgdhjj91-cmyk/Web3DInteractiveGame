export type TownServiceId =
  | "coffee"
  | "garden"
  | "lost-found"
  | "clinic"
  | "hotel"
  | "news-kiosk"
  | "snack-kiosk"
  | "postcard-kiosk"
  | "train"
  | "town-safety"
  | "business-advice";

export type TownServiceReply = {
  id: string;
  label: string;
  response: string;
};

export type TownServiceChallenge = {
  id: string;
  prompt: string;
  choices: Array<{ id: string; label: string }>;
  correctChoiceId: string;
  successMessage: string;
  retryMessage: string;
};

export type TownServiceDefinition = {
  id: TownServiceId;
  hotspotId: string;
  name: string;
  characterName: string;
  role: string;
  greeting: string;
  taskLabel: string;
  replies: [TownServiceReply, TownServiceReply];
  challenges: TownServiceChallenge[];
};

export type TownAchievementId = "first-shift" | "main-street-helper" | "all-aboard" | "local-legend" | "delivery-club";

export type TownAchievementDefinition = {
  id: TownAchievementId;
  title: string;
  description: string;
};

const reply = (id: string, label: string, response: string): TownServiceReply => ({ id, label, response });
const choice = (id: string, label: string) => ({ id, label });

export const townServices: TownServiceDefinition[] = [
  {
    id: "coffee",
    hotspotId: "service-coffee",
    name: "Sunbeam Coffee",
    characterName: "Mina",
    role: "Cafe host",
    greeting: "Welcome in! I make each cup to match the customer's kind of day.",
    taskLabel: "Help brew an order",
    replies: [
      reply("warm", "Something warm sounds lovely.", "Then you have excellent timing. The kettle just started singing."),
      reply("help", "Need an extra pair of hands?", "Always. You read this little cafe perfectly."),
    ],
    challenges: [
      {
        id: "calm-evening",
        prompt: "A guest wants a calm, caffeine-free drink before bedtime. What should we make?",
        choices: [choice("chamomile", "Chamomile honey tea"), choice("espresso", "Double espresso"), choice("cola", "Iced cola")],
        correctChoiceId: "chamomile",
        successMessage: "A gentle cup for a gentle evening. Mina adds a tiny honey swirl.",
        retryMessage: "That might keep our guest awake. Look for the caffeine-free choice.",
      },
      {
        id: "rainy-warmup",
        prompt: "A traveler arrives chilly from the rain and asks for something warm and creamy.",
        choices: [choice("cocoa", "Cinnamon cocoa"), choice("lemonade", "Iced lemonade"), choice("water", "Sparkling water")],
        correctChoiceId: "cocoa",
        successMessage: "Perfect. The cocoa gets a cinnamon cloud on top.",
        retryMessage: "Refreshing, but not very warming. Try the coziest cup.",
      },
    ],
  },
  {
    id: "garden",
    hotspotId: "service-garden",
    name: "Fern & Sprout",
    characterName: "Fern",
    role: "Plant keeper",
    greeting: "Every plant tells you what it needs. We only have to notice the clues.",
    taskLabel: "Care for a plant",
    replies: [
      reply("learn", "Teach me to read the leaves.", "Gladly. Plants are quiet, but never secretive."),
      reply("dirty", "I do not mind getting muddy.", "That is the official uniform around here."),
    ],
    challenges: [
      {
        id: "dry-herb",
        prompt: "The mint's soil is dry and its leaves are drooping. What should happen first?",
        choices: [choice("water", "Water the soil gently"), choice("paint", "Paint the leaves"), choice("trim", "Remove every leaf")],
        correctChoiceId: "water",
        successMessage: "The soil drinks slowly and the mint begins to perk up.",
        retryMessage: "The droop and dry soil are the clues. Try the gentlest first step.",
      },
      {
        id: "sunburnt-fern",
        prompt: "A fern has pale, crispy patches after a full day in direct sun. Where should it move?",
        choices: [choice("shade", "Bright shade"), choice("roof", "A dark cupboard"), choice("sun", "Closer to the noon sun")],
        correctChoiceId: "shade",
        successMessage: "Bright shade gives the fern light without the harsh heat.",
        retryMessage: "The crispy patches suggest too much direct sun, not too little light.",
      },
    ],
  },
  {
    id: "lost-found",
    hotspotId: "service-lost-found",
    name: "Melody Music Shop",
    characterName: "Streamer",
    role: "Music shop host",
    greeting: "Every instrument has its own voice. Let us find the sound that fits today's song.",
    taskLabel: "Solve a music challenge",
    replies: [
      reply("listen", "I am ready to listen.", "Perfect. Good musicians begin with careful ears."),
      reply("instruments", "Show me the instruments.", "Guitars, piano, and rhythm—let us match each sound."),
    ],
    challenges: [
      {
        id: "guitar-strings",
        prompt: "Which instrument makes music by strumming strings?",
        choices: [choice("guitar", "Guitar"), choice("drum", "Drum"), choice("flute", "Flute")],
        correctChoiceId: "guitar",
        successMessage: "That bright guitar chord rings through the shop.",
        retryMessage: "Look for the instrument with strings across its body.",
      },
      {
        id: "piano-high-note",
        prompt: "On a piano, which direction usually leads to higher notes?",
        choices: [choice("right", "Move right"), choice("left", "Move left"), choice("pedal", "Press only the pedal")],
        correctChoiceId: "right",
        successMessage: "The notes climb higher as you move along the piano keys.",
        retryMessage: "Imagine the piano keys running from low notes on the left to high notes on the right.",
      },
    ],
  },
  {
    id: "clinic",
    hotspotId: "service-clinic",
    name: "Sunny Day Clinic",
    characterName: "Dr. Sunny",
    role: "Community doctor",
    greeting: "Nothing dramatic today, thankfully. A well-packed care kit still matters.",
    taskLabel: "Prepare a care kit",
    replies: [
      reply("careful", "I will check every label.", "That careful habit is exactly what a clinic needs."),
      reply("simple", "Give me a simple case.", "Simple, safe, and useful coming right up."),
    ],
    challenges: [
      {
        id: "scraped-knee",
        prompt: "Someone has a small scraped knee after a tumble. Which everyday supply belongs in the care kit?",
        choices: [choice("bandage", "Clean bandage"), choice("candy", "Loose candy"), choice("perfume", "Bottle of perfume")],
        correctChoiceId: "bandage",
        successMessage: "Clean, covered, and ready for a quiet rest.",
        retryMessage: "Choose the clean item made to protect a small scrape.",
      },
      {
        id: "sunny-walk",
        prompt: "A neighbor is planning a long sunny walk. What is the sensible item to pack?",
        choices: [choice("sunscreen", "Sunscreen"), choice("blanket", "Heavy wool blanket"), choice("lamp", "Desk lamp")],
        correctChoiceId: "sunscreen",
        successMessage: "A little preparation makes the sunny walk much kinder.",
        retryMessage: "Think about protecting skin during a long time outdoors.",
      },
    ],
  },
  {
    id: "hotel",
    hotspotId: "service-hotel",
    name: "Moonbeam Hotel",
    characterName: "Bea",
    role: "Welcome-desk host",
    greeting: "A thoughtful welcome can make a strange town feel like home.",
    taskLabel: "Prepare a welcome gift",
    replies: [
      reply("welcome", "Let us make someone feel welcome.", "That is the spirit of this whole little hotel."),
      reply("details", "Tell me what the guest likes.", "You noticed the secret: good hosting is all in the details."),
    ],
    challenges: [
      {
        id: "reader-room",
        prompt: "A quiet guest asks for a rainy-day room and loves reading. Which welcome gift fits best?",
        choices: [choice("bookmark", "Handmade bookmark"), choice("whistle", "Loud train whistle"), choice("ball", "Beach ball")],
        correctChoiceId: "bookmark",
        successMessage: "The bookmark waits beside the lamp for a perfectly quiet evening.",
        retryMessage: "Choose the small gift that matches a reader's rainy day.",
      },
      {
        id: "early-traveler",
        prompt: "A guest leaves on the first train tomorrow. What should Bea place by the door?",
        choices: [choice("timetable", "Train timetable"), choice("watering-can", "Watering can"), choice("cake-pan", "Cake pan")],
        correctChoiceId: "timetable",
        successMessage: "Now the early traveler can leave without rushing.",
        retryMessage: "What would help someone catch an early departure?",
      },
    ],
  },
  {
    id: "news-kiosk",
    hotspotId: "service-kiosk-news",
    name: "Nori's News Nook",
    characterName: "Nori",
    role: "Town reporter",
    greeting: "A good headline helps neighbors find the useful part first.",
    taskLabel: "Choose today's headline",
    replies: [
      reply("news", "What is happening today?", "Plenty - but we only print what helps the town."),
      reply("editor", "I can help edit the board.", "Wonderful. Short, clear, and kind is our house style."),
    ],
    challenges: [
      {
        id: "garden-class",
        prompt: "Fern is teaching a free plant-care class at 3 PM. Which headline is clearest?",
        choices: [choice("clear", "Free plant-care class - Garden Shop, 3 PM"), choice("vague", "Something green may happen"), choice("wrong", "Train delayed all day")],
        correctChoiceId: "clear",
        successMessage: "Clear time, place, and purpose. The notice board is ready.",
        retryMessage: "A useful headline should tell neighbors what, where, and when.",
      },
      {
        id: "last-train",
        prompt: "The last train leaves at 8 PM tonight. Which notice helps travelers most?",
        choices: [choice("time", "Last train tonight: 8 PM"), choice("poem", "Rails hum under moonlight"), choice("closed", "Station closed forever")],
        correctChoiceId: "time",
        successMessage: "Travelers can see the important time at a glance.",
        retryMessage: "Keep the notice accurate and put the departure time first.",
      },
    ],
  },
  {
    id: "snack-kiosk",
    hotspotId: "service-kiosk-snack",
    name: "Taro's Travel Treats",
    characterName: "Taro",
    role: "Snack keeper",
    greeting: "The right little snack can rescue a long walk or train ride.",
    taskLabel: "Pack a travel snack",
    replies: [
      reply("hungry", "Now I am hungry too.", "Occupational hazard. We will pack the guest's order first."),
      reply("match", "Tell me the traveler's request.", "Listen closely and the perfect snack usually names itself."),
    ],
    challenges: [
      {
        id: "crunchy-apple",
        prompt: "A traveler asks for something fruity, crisp, and easy to carry.",
        choices: [choice("apple", "Apple slices"), choice("soup", "Bowl of soup"), choice("cocoa", "Hot cocoa")],
        correctChoiceId: "apple",
        successMessage: "Crisp apple slices go neatly into a paper pouch.",
        retryMessage: "Look for the fruity choice that travels without a bowl or cup.",
      },
      {
        id: "warm-bun",
        prompt: "A chilly passenger wants a warm snack that is not too messy.",
        choices: [choice("bun", "Steamed vegetable bun"), choice("ice", "Ice pop"), choice("salad", "Large dressed salad")],
        correctChoiceId: "bun",
        successMessage: "Warm, tidy, and easy to eat before boarding.",
        retryMessage: "Choose the warm handheld option.",
      },
    ],
  },
  {
    id: "postcard-kiosk",
    hotspotId: "service-kiosk-postcard",
    name: "Suki's Postcards",
    characterName: "Suki",
    role: "Postcard artist",
    greeting: "Every visitor remembers a different corner of town. Let us find theirs.",
    taskLabel: "Match a postcard clue",
    replies: [
      reply("memory", "I want to send a tiny memory.", "That is exactly what a postcard is for."),
      reply("landmark", "Give me a landmark clue.", "All right, picture this one carefully."),
    ],
    challenges: [
      {
        id: "spinning-sails",
        prompt: "The visitor remembers tall spinning sails beside the village path.",
        choices: [choice("windmill", "Pastel windmill"), choice("hospital", "Hospital"), choice("station", "Train station")],
        correctChoiceId: "windmill",
        successMessage: "The windmill postcard catches the whole breezy memory.",
        retryMessage: "Which landmark is known for tall sails that turn in the wind?",
      },
      {
        id: "plaza-water",
        prompt: "The visitor remembers sparkling water at the heart of the plaza.",
        choices: [choice("fountain", "Plaza fountain"), choice("hotel", "Hotel"), choice("barn", "Barn")],
        correctChoiceId: "fountain",
        successMessage: "A fountain postcard is ready for its stamp.",
        retryMessage: "Look for the central landmark with sparkling water.",
      },
    ],
  },
  {
    id: "train",
    hotspotId: "service-train",
    name: "Relax Town Station",
    characterName: "Conductor Jun",
    role: "Station conductor",
    greeting: "Welcome aboard the planning part. A smooth trip begins before the train moves.",
    taskLabel: "Check a route",
    replies: [
      reply("ticket", "I am ready to check tickets.", "Good eye. The timetable and platform signs are yours."),
      reply("journey", "Where is everyone going?", "Somewhere lovely, if we send them to the right platform."),
    ],
    challenges: [
      {
        id: "coast-local",
        prompt: "The Coast Local leaves at 10:15 from Platform 2. Which ticket note is correct?",
        choices: [choice("p2", "Coast Local - 10:15 - Platform 2"), choice("p1", "Coast Local - 10:15 - Platform 1"), choice("late", "Coast Local - 11:50 - Platform 2")],
        correctChoiceId: "p2",
        successMessage: "Ticket checked and platform confirmed. All aboard!",
        retryMessage: "Match both the departure time and platform number exactly.",
      },
      {
        id: "meadow-express",
        prompt: "The Meadow Express is the 14:30 departure on Platform 1.",
        choices: [choice("right", "Meadow Express - 14:30 - Platform 1"), choice("time", "Meadow Express - 13:40 - Platform 1"), choice("platform", "Meadow Express - 14:30 - Platform 3")],
        correctChoiceId: "right",
        successMessage: "The route card is stamped and the passenger is on the right platform.",
        retryMessage: "Check the route name, time, and platform together.",
      },
    ],
  },
  {
    id: "town-safety",
    hotspotId: "main-town-police",
    name: "Town Safety Desk",
    characterName: "Police",
    role: "Community safety officer",
    greeting: "A safe town starts with calm choices and neighbors who look out for each other.",
    taskLabel: "Solve a safety task",
    replies: [
      reply("ready", "I am ready to help.", "Good. Staying observant is one of the best ways to help the town."),
      reply("learn", "Teach me a safety rule.", "Absolutely. We will practice what to do before a problem becomes bigger."),
    ],
    challenges: [
      {
        id: "safe-crossing",
        prompt: "What is the safest way to cross a busy town road?",
        choices: [choice("crosswalk", "Use the crosswalk and check both ways"), choice("dash", "Run between parked cars"), choice("phone", "Look only at your phone")],
        correctChoiceId: "crosswalk",
        successMessage: "Correct. A clear crossing and careful look keep everyone safer.",
        retryMessage: "Choose the marked crossing and make sure traffic has stopped.",
      },
      {
        id: "lost-child",
        prompt: "A lost child asks for help in the plaza. What should you do first?",
        choices: [choice("officer", "Stay nearby and find a trusted officer"), choice("leave", "Walk away"), choice("secret", "Take them somewhere hidden")],
        correctChoiceId: "officer",
        successMessage: "Good choice. Staying visible and getting trusted help keeps the child safe.",
        retryMessage: "Keep the child in a public place and contact a trusted helper.",
      },
    ],
  },
  {
    id: "business-advice",
    hotspotId: "main-town-business-man",
    name: "Town Business Desk",
    characterName: "Business Man",
    role: "Small-business adviser",
    greeting: "A good business treats its customers fairly and keeps careful track of every coin.",
    taskLabel: "Solve a business task",
    replies: [
      reply("budget", "Help me plan a budget.", "Excellent. A simple plan makes every coin easier to understand."),
      reply("customer", "How should we help customers?", "Listen carefully, explain clearly, and always be fair."),
    ],
    challenges: [
      {
        id: "shop-budget",
        prompt: "The shop budget is 10 coins and supplies cost 7. How many coins remain?",
        choices: [choice("three", "3 coins"), choice("seven", "7 coins"), choice("seventeen", "17 coins")],
        correctChoiceId: "three",
        successMessage: "Exactly. Three coins remain in the budget.",
        retryMessage: "Subtract the supply price from the total budget.",
      },
      {
        id: "wrong-change",
        prompt: "A customer receives the wrong change. What should the business do?",
        choices: [choice("correct", "Apologize and correct the change"), choice("ignore", "Ignore the customer"), choice("hide", "Hide the receipt")],
        correctChoiceId: "correct",
        successMessage: "Right. Honest service builds customer trust.",
        retryMessage: "Choose the response that is fair to the customer.",
      },
    ],
  },
];

export const townServicesById = Object.fromEntries(townServices.map((service) => [service.id, service])) as Record<TownServiceId, TownServiceDefinition>;
export const townServicesByHotspotId = Object.fromEntries(townServices.map((service) => [service.hotspotId, service])) as Record<string, TownServiceDefinition>;

export const townAchievements: TownAchievementDefinition[] = [
  { id: "first-shift", title: "First Day on the Job", description: "Complete your first town service." },
  { id: "main-street-helper", title: "Main Street Helper", description: "Help the cafe, garden shop, clinic, and any kiosk." },
  { id: "all-aboard", title: "All Aboard", description: "Complete a route check at the train station." },
  { id: "local-legend", title: "Everybody Knows Your Name", description: "Complete every town service at least once." },
  { id: "delivery-club", title: "Best Friend Delivery Club", description: "Finish all five animal errands." },
];

export const townAchievementsById = Object.fromEntries(townAchievements.map((achievement) => [achievement.id, achievement])) as Record<TownAchievementId, TownAchievementDefinition>;

export function getTownServiceDailyChallenge(serviceId: TownServiceId, dateKey: string): TownServiceChallenge {
  const service = townServicesById[serviceId];
  const hash = Array.from(`${dateKey}:${serviceId}`).reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return service.challenges[hash % service.challenges.length];
}
