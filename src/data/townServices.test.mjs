import assert from "node:assert/strict";
import { animalErrands } from "./animalErrands.ts";
import {
  getTownServiceDailyChallenge,
  townAchievements,
  townServices,
  townServicesById,
} from "./townServices.ts";
import { npcAnimalsById } from "./npcAnimals.ts";
import { hotspots } from "./hotspots.ts";
import { townLayoutItems } from "./townLayout.ts";

const expectedServiceIds = [
  "coffee",
  "garden",
  "lost-found",
  "clinic",
  "hotel",
  "news-kiosk",
  "snack-kiosk",
  "postcard-kiosk",
  "train",
  "town-safety",
  "business-advice",
];

assert.deepEqual(townServices.map((service) => service.id), expectedServiceIds, "every requested building has one service");
assert.equal(new Set(townServices.map((service) => service.hotspotId)).size, townServices.length, "service hotspots are unique");

for (const service of townServices) {
  assert.ok(service.characterName.trim(), `${service.id} has a named worker`);
  assert.ok(service.role.trim(), `${service.id} explains the worker role`);
  assert.equal(service.replies.length, 2, `${service.id} offers two conversation replies`);
  assert.ok(service.replies.every((reply) => reply.label.trim() && reply.response.trim()), `${service.id} replies have visible outcomes`);
  assert.ok(service.challenges.length >= 2, `${service.id} rotates at least two daily challenges`);
  for (const challenge of service.challenges) {
    assert.ok(challenge.prompt.trim(), `${service.id}/${challenge.id} has a prompt`);
    assert.ok(challenge.choices.length >= 3, `${service.id}/${challenge.id} has at least three choices`);
    assert.equal(challenge.choices.filter((choice) => choice.id === challenge.correctChoiceId).length, 1, `${service.id}/${challenge.id} has one valid answer`);
    assert.ok(challenge.successMessage.trim() && challenge.retryMessage.trim(), `${service.id}/${challenge.id} explains both outcomes`);
  }

  const first = getTownServiceDailyChallenge(service.id, "2026-08-01");
  const repeat = getTownServiceDailyChallenge(service.id, "2026-08-01");
  assert.deepEqual(repeat, first, `${service.id} challenge selection is deterministic for a local date`);
  assert.ok(service.challenges.some((challenge) => challenge.id === first.id), `${service.id} daily challenge belongs to the service`);

  const hotspot = hotspots.find((candidate) => candidate.id === service.hotspotId);
  const layoutItem = townLayoutItems.find((item) => item.hotspotId === service.hotspotId);
  assert.ok(layoutItem || hotspot?.scene === "tentRoom", `${service.id} links to its town building or Main Town NPC`);
  assert.equal(hotspot?.modal.variant, "townService", `${service.id} opens the shared service modal`);
}

assert.equal(Object.keys(townServicesById).length, townServices.length, "service lookup contains every definition");
assert.equal(townServicesById["lost-found"].name, "Melody Music Shop", "the former misc-shop service is music themed");
assert.equal(townServicesById["lost-found"].characterName, "Streamer", "the Music Shop quest belongs to the Streamer NPC");
assert.ok(townServicesById["lost-found"].challenges.every((challenge) => /music|instrument|sound|note|rhythm|piano|guitar/i.test(challenge.prompt)), "every Music Shop challenge is music themed");
assert.equal(townServicesById["town-safety"].hotspotId, "main-town-police", "the safety quest belongs to the Police NPC");
assert.ok(townServicesById["town-safety"].challenges.every((challenge) => /safe|safety|cross|lost|help|emergency/i.test(challenge.prompt)), "Police challenges teach town safety");
assert.equal(townServicesById["business-advice"].hotspotId, "main-town-business-man", "the business quest belongs to the Business Man NPC");
assert.ok(townServicesById["business-advice"].challenges.every((challenge) => /budget|price|customer|receipt|change|spend/i.test(challenge.prompt)), "Business Man challenges teach practical business skills");
assert.equal(townAchievements.length, 5, "the passport exposes five permanent achievements");
assert.deepEqual(
  townAchievements.map((achievement) => achievement.id),
  ["first-shift", "main-street-helper", "all-aboard", "local-legend", "delivery-club"],
  "achievement IDs stay stable for saved progress",
);

assert.equal(animalErrands.length, 5, "each roaming animal has one errand");
assert.equal(new Set(animalErrands.map((errand) => errand.npcId)).size, animalErrands.length, "errand NPCs are unique");
for (const errand of animalErrands) {
  assert.ok(npcAnimalsById[errand.npcId], `${errand.npcId} is an existing animal NPC`);
  assert.ok(townServicesById[errand.serviceId], `${errand.npcId} points to a known service`);
  assert.ok(errand.request.trim() && errand.activeHint.trim() && errand.thanks.trim(), `${errand.npcId} has complete errand dialogue`);
}

assert.equal(hotspots.find((hotspot) => hotspot.id === "circus")?.modal.variant, "townPassport", "Town Hall opens the achievement passport");
