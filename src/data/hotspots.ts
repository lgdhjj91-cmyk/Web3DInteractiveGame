import type { ModalContent, Vec3 } from "../types";
import type { SceneId } from "../store/gameStore";

export type Hotspot = {
  id: string;
  label: string;
  scene: SceneId;
  position: Vec3;
  radius: number;
  markerHeight?: number;
  actionLabel?: string;
  action?: {
    type: "scene";
    targetScene: SceneId;
    spawnPosition: Vec3;
  };
  modal: ModalContent;
};

export const hotspots: Hotspot[] = [
  {
    id: "circus",
    label: "Welcome Tent",
    scene: "town",
    position: [0, 0, -4.1],
    radius: 2.7,
    modal: {
      title: "Welcome to Pastel Plaza",
      body: "A tiny interactive homepage world. Swap this panel for your intro, product story, or launch announcement.",
      actionLabel: "Say hello",
    },
  },
  {
    id: "fountain",
    label: "About",
    scene: "town",
    position: [-6.6, 0, 2.45],
    radius: 2.25,
    modal: {
      title: "About This World",
      body: "This fountain can become an about section, mission note, or studio profile. Movement and interactions are simple distance checks for now.",
      actionLabel: "Read more",
    },
  },
  {
    id: "shop",
    label: "Collab Shop",
    scene: "town",
    position: [7, 0, 1.7],
    radius: 2.35,
    modal: {
      title: "Collaborations",
      body: "A cozy place to feature partners, services, sponsorships, or booking links. Future shop models should live under /public/models.",
      actionLabel: "Open shop",
    },
  },
  {
    id: "gallery",
    label: "Gallery",
    scene: "town",
    position: [2.2, 0, 7.85],
    radius: 2.45,
    modal: {
      title: "Gallery Frames",
      body: "Use this area for portfolio cards, images, case studies, or small playable demos once the placeholder frames are replaced.",
      actionLabel: "View gallery",
    },
  },
  {
    id: "tic-tac-toe",
    label: "Tic Tac Toe",
    scene: "town",
    position: [4.95, 0, 8.85],
    radius: 2.1,
    modal: {
      title: "Tic Tac Toe",
      body: "Play a quick test round. X starts first.",
      actionLabel: "Reset game",
      variant: "ticTacToe",
    },
  },
  {
    id: "sign",
    label: "Contact",
    scene: "town",
    position: [-8.3, 0, -5.4],
    radius: 2.1,
    modal: {
      title: "Contact Board",
      body: "Add your email, social links, newsletter signup, or a tiny guestbook here. The modal is plain HTML and easy to extend.",
      actionLabel: "Get in touch",
    },
  },
  {
    id: "house",
    label: "Home",
    scene: "town",
    position: [-3.9, 0, -9.8],
    radius: 2.35,
    markerHeight: 2.65,
    actionLabel: "Press E to enter",
    action: {
      type: "scene",
      targetScene: "room",
      spawnPosition: [0, 0, 1.8],
    },
    modal: {
      title: "Home",
      body: "Enter the house to visit the room.",
      actionLabel: "Enter",
    },
  },
  {
    id: "room-exit",
    label: "Door",
    scene: "room",
    position: [0, 0, 4.05],
    radius: 1.25,
    markerHeight: 2.15,
    actionLabel: "Press E to leave",
    action: {
      type: "scene",
      targetScene: "town",
      spawnPosition: [-3.9, 0, -7.05],
    },
    modal: {
      title: "Door",
      body: "Leave the room and return to the town.",
      actionLabel: "Leave",
    },
  },
  {
    id: "animal-cow",
    label: "Cow: Moo!",
    scene: "town",
    position: [8.7, 0, 7.65],
    radius: 2.35,
    markerHeight: 3.25,
    modal: {
      title: "Cow",
      body: "Moo! This cow marks the animal corner. More animal behaviors can be added here later.",
      actionLabel: "Pet cow",
      variant: "animal",
    },
  },
  {
    id: "animal-sheep",
    label: "Sheep: Baa!",
    scene: "town",
    position: [10.35, 0, 8.85],
    radius: 2.15,
    markerHeight: 2.85,
    modal: {
      title: "Sheep",
      body: "Baa! A small sheep friend for the plaza farm area.",
      actionLabel: "Pet sheep",
      variant: "animal",
    },
  },
  {
    id: "animal-pig",
    label: "Pig: Oink!",
    scene: "town",
    position: [12, 0, 7.55],
    radius: 2.15,
    markerHeight: 2.75,
    modal: {
      title: "Pig",
      body: "Oink! This pig is interactive now, so E opens this animal note.",
      actionLabel: "Pet pig",
      variant: "animal",
    },
  },
  {
    id: "animal-llama",
    label: "Llama: Hi!",
    scene: "town",
    position: [13.35, 0, 8.95],
    radius: 2.2,
    markerHeight: 3.55,
    modal: {
      title: "Llama",
      body: "Hi! The llama stands a little taller so the bubble sits higher too.",
      actionLabel: "Pet llama",
      variant: "animal",
    },
  },
];

export function getHotspotsForScene(scene: SceneId) {
  return hotspots.filter((hotspot) => hotspot.scene === scene);
}
