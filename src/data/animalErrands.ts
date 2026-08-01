import type { TownServiceId } from "./townServices.ts";

export type AnimalErrandDefinition = {
  npcId: string;
  serviceId: TownServiceId;
  title: string;
  request: string;
  activeHint: string;
  readyMessage: string;
  thanks: string;
};

export const animalErrands: AnimalErrandDefinition[] = [
  {
    npcId: "animal-cow",
    serviceId: "coffee",
    title: "Mallow's Comfort Cup",
    request: "Mina promised me a warm comfort drink. Could you help her prepare today's order?",
    activeHint: "Complete a fresh helper task at Sunbeam Coffee, then come back to Mallow.",
    readyMessage: "Moo! I can smell cinnamon. Did the comfort cup go well?",
    thanks: "That sounds perfect. You made the whole meadow feel warmer.",
  },
  {
    npcId: "animal-sheep",
    serviceId: "postcard-kiosk",
    title: "Puff's Picture Post",
    request: "I want to send a town postcard, but I cannot choose the right landmark. Will you help Suki?",
    activeHint: "Complete a fresh postcard clue at Suki's Postcards, then return to Puff.",
    readyMessage: "Baa! Did you find the picture that feels most like our town?",
    thanks: "The postcard is lovely. I will keep one woolly corner for your name.",
  },
  {
    npcId: "animal-pig",
    serviceId: "clinic",
    title: "Peaches' Care Pack",
    request: "I am making a little care pack for the barn. Could you help Dr. Sunny check the supplies?",
    activeHint: "Complete a fresh care-kit task at Sunny Day Clinic, then return to Peaches.",
    readyMessage: "Oink! Is the barn care pack ready and sensible?",
    thanks: "Now everyone can tumble, recover, and get back to adventuring safely.",
  },
  {
    npcId: "animal-llama",
    serviceId: "train",
    title: "Lumi's Timetable",
    request: "The station board is too far away for even my tall view. Could you check a route with Jun?",
    activeHint: "Complete a fresh route check at Pastel Plaza Station, then return to Lumi.",
    readyMessage: "Hi again! Which platform did the timetable point toward?",
    thanks: "Perfect. Now I can daydream about the journey without missing the train.",
  },
  {
    npcId: "animal-chicken",
    serviceId: "garden",
    title: "Clover's Seed Advice",
    request: "Cluck! I found a tiny seed by the barn. Could you help Fern with today's plant question?",
    activeHint: "Complete a fresh plant-care task at Fern & Sprout, then return to Clover.",
    readyMessage: "Cluck-cluck! Did Fern teach you what our little seed needs?",
    thanks: "Then we will give it water, patience, and the sunniest barn song.",
  },
];

export const animalErrandsByNpcId = Object.fromEntries(animalErrands.map((errand) => [errand.npcId, errand])) as Record<string, AnimalErrandDefinition>;
