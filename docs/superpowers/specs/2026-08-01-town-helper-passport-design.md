# Town Helper Passport Design

## Objective

Turn the shopping street, hospital, hotel, kiosks, train station, and roaming animals into a connected cozy-game loop. Every featured building must offer conversation plus a small playable task, actions must feed the existing daily quest economy, and progress must persist in the browser.

## Design Decision

Implement one data-driven **Town Helper Passport** rather than unrelated minigames or full building interiors.

- Independent minigames would create variety but duplicate UI, state, and testing while making the town feel like a menu collection.
- Full interiors and NPC schedules would be immersive but require new scenes, assets, navigation, animation, and performance work well beyond this iteration.
- A shared passport keeps each place distinct through its writing and challenge while connecting every action to stamps, achievements, animal errands, and existing coins and daily quests.

The user explicitly asked for autonomous implementation without approval pauses, so that instruction serves as approval for this design and its implementation plan.

## Research Applied

The design follows four findings from the research pass:

1. Cozy-game players value agency, escapism, heartwarming narrative, and freedom to choose their own goals. Building tasks therefore remain optional, short, forgiving, and completable in any order.
2. Immediate, legible feedback is essential. Correct actions will produce a success state, sound, stamp progress, quest progress, coin rewards, and achievement celebrations where applicable.
3. Daily systems become demotivating when they demand repetitive grinding. Each service pays its daily reward once, never punishes a wrong answer, and the broader quest pool offers more tasks than the player must complete.
4. Memorable cozy worlds connect NPC identity, environmental purpose, exploration, and collectible rewards. Animal errands will point players back into the street, and train progression will act as a destination rather than an isolated popup.

Sources consulted include Game Accessibility Guidelines, Game Developer discussions of feedback, autonomy, and quest structure, recent cozy-game motivation research, and player feedback from Animal Crossing and Palia communities.

## Player Loop

1. Approach a building and use the existing E/click/touch interaction.
2. Meet the named shopkeeper or worker and choose one conversational reply.
3. Start the building's short service challenge.
4. Select an answer or action. Wrong choices receive a gentle contextual hint and can be retried immediately.
5. A correct choice awards the building's daily passport stamp, one coin, daily-quest progress, and any newly earned achievement.
6. Talk to an animal to accept an optional errand connected to one of the services.
7. Complete that building after accepting the errand, then return to the animal to claim two coins and advance animal-related achievements.
8. Visit Town Hall to review all permanent achievements and overall progress.

There are no failure timers, resource loss, forced ordering, or streak penalties.

## Interactive Places

| Hotspot | Character | Task identity | Example challenge |
| --- | --- | --- | --- |
| Coffee Shop | Mina | Brew helper | Match a customer's mood to a gentle drink order |
| Gardening Shop | Fern | Plant-care helper | Choose the best care step for a plant's condition |
| Misc Shop | Pip | Lost-and-found clerk | Match a found object to its owner clue |
| Hospital | Dr. Sunny | Care-kit helper | Choose the safe everyday supply for a minor need |
| Hotel | Bea | Welcome-desk helper | Match a guest preference to a room welcome item |
| Kiosk A | Nori | Newsstand helper | Pick the correct local headline or notice |
| Kiosk B | Taro | Snack helper | Match a traveler to a simple snack request |
| Kiosk C | Suki | Postcard helper | Choose the landmark that fits a postcard clue |
| Train Station | Conductor Jun | Route helper | Pick the correct platform or departure from a timetable clue |
| Town Hall | Mayor Maple | Passport desk | Review progress, stamps, and achievement descriptions |

Each service uses a small pool of deterministic daily challenges so repeat visits change across days without depending on a server or random state that is difficult to reproduce.

## Animals and Errands

Each existing animal receives one permanent, optional errand:

- Mallow needs a comforting Coffee Shop order.
- Puff needs a postcard from Kiosk C.
- Peaches needs a small care pack from the Hospital.
- Lumi needs a timetable checked at the Train Station.
- Clover needs gardening advice from the Gardening Shop.

Animal dialogue shows one of four explicit states: available, active, ready to claim, or completed. An errand only becomes ready after the relevant service is completed after acceptance, which creates an actual out-and-back journey. Existing once-per-day friendship behavior remains unchanged.

## Progress and Achievements

The new versioned local state stores:

- completion count and last rewarded date per service;
- total passport stamps and the set of unique services completed;
- animal errand state plus the service completion count recorded at acceptance;
- permanently unlocked achievement IDs;
- a short in-memory achievement celebration queue.

Achievements are computed from actions rather than manually toggled:

- **First Day on the Job** — complete any service.
- **Main Street Helper** — complete Coffee, Gardening, Hospital, and one Kiosk service.
- **All Aboard** — complete the Train Station task.
- **Everybody Knows Your Name** — complete every building service at least once.
- **Best Friend Delivery Club** — finish all five animal errands.

Repeated service play is allowed, but the coin reward and passport stamp are awarded only once per local date per service. Existing quest coins and build spending remain the shared economy.

## Architecture

### Data

`src/data/townServices.ts` defines service IDs, building hotspot metadata, characters, conversation responses, challenge pools, and achievement definitions. `src/data/animalErrands.ts` maps the five animals to service requirements and dialogue.

### State

`src/game/townProgressStore.ts` owns pure state transitions, localStorage normalization, Zustand actions, achievement derivation, and the celebration queue. Pure functions are exported for deterministic tests.

### World integration

Existing shopping-street and rail-station layout entries receive stable hotspot IDs. `src/data/hotspots.ts` adds nine service hotspots plus the Town Hall passport hotspot and continues resolving positions through authored layout overrides.

### UI

`src/ui/TownServiceModal.tsx` renders the shared conversation/challenge flow. `src/ui/TownPassport.tsx` renders progress and achievement details. `src/ui/AchievementToast.tsx` provides a polite live-region celebration and consumes the queued unlock after display. `NpcDialogueModal` gains the animal-errand section without changing friendship logic.

`ModalOverlay` routes the new `townService` and `townPassport` variants. New styles extend the existing warm pastel modal system; no new visual theme or generated art is required because this is a focused feature surface inside the established design system.

### Quest integration

Add `COMPLETE_TOWN_SERVICE` and `COMPLETE_ANIMAL_ERRAND` events to the existing quest event union. Add daily definitions that encourage completing any two services, checking the station, and completing an animal errand. Service completion and errand claims record these events exactly once per reward.

## Error Handling and Accessibility

- Invalid or old localStorage data normalizes to safe defaults.
- Unknown service or animal IDs return unchanged state.
- A wrong challenge choice gives text feedback and never removes progress or currency.
- All task choices are native buttons with visible focus states and touch-friendly sizing.
- Status changes use text and an `aria-live` region, never color or sound alone.
- The modal supports keyboard, pointer, and the existing touch interaction path.
- Achievement animation respects `prefers-reduced-motion`.

## Testing

1. Pure state tests cover daily reward idempotency, achievement thresholds, errand acceptance/readiness/claiming, migration, and malformed storage.
2. Data tests assert every requested building has a unique hotspot, conversation, valid challenge pool, and layout link.
3. Quest tests cover the two new event types and metadata matching.
4. UI contract tests assert modal routing, accessible status text, achievement mounting, and animal errand controls.
5. Full Node test suite, TypeScript build, and Vite production build must pass.
6. Browser QA must walk from the town spawn to at least Coffee Shop, Hospital, an animal, and Train Station; complete a service; verify quest/coin feedback; accept and progress an animal errand; review the passport; inspect desktop and mobile layouts; and capture a screenshot for visual comparison against the existing Pastel Plaza style.

## Scope Boundaries

This iteration does not add building interiors, server-backed chat, real-time multiplayer, voice dialogue, train travel to a new map, or new 3D models. The architecture leaves room for those later, but the deliverable is a complete connected interaction loop using the town that already exists.
