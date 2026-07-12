import type { AssetId } from "./assets";
import type { Vec3 } from "../types";

export type DefaultBuildObject = {
  id: string;
  assetId: AssetId;
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
  label: string;
  metadata: Record<string, unknown>;
};

export const DEFAULT_BUILD_OBJECTS = [
  { id: "e56936b4-b514-460f-b708-91c6f42a116a", assetId: "wooden-deer", position: [-5.305, 0, 8.834], rotation: [0, 0, 0], scale: [1.72, 1.72, 1.72], label: "Wooden Deer", metadata: { buildCost: 2 } },
  { id: "24c0bbfc-00b1-4b6b-85ac-85ee7ee200a3", assetId: "road", position: [-1.568, 0, 4.813], rotation: [0, 0, 0], scale: [1.12, 1.12, 1.12], label: "Grey Road Tile", metadata: { buildCost: 0 } },
  { id: "14bad554-8765-449c-9d63-e748941b0040", assetId: "road", position: [-1.549, 0, 6.51], rotation: [0, 0, 0], scale: [1.12, 1.12, 1.12], label: "Grey Road Tile Copy", metadata: { buildCost: 0 } },
  { id: "4e0a0402-8bc6-4385-a007-eabbbdbff825", assetId: "road", position: [-1.556, 0, 8.149], rotation: [0, 0, 0], scale: [1.12, 1.12, 1.12], label: "Grey Road Tile Copy Copy", metadata: { buildCost: 0 } },
  { id: "a6b64773-bebf-4add-9bec-c324af19d735", assetId: "road", position: [-1.545, 0, 9.86], rotation: [0, 0, 0], scale: [1.12, 1.12, 1.12], label: "Grey Road Tile Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "5344e449-a576-4242-9fe1-9ba455a141f3", assetId: "road", position: [-1.542, 0, 11.514], rotation: [0, 0, 0], scale: [1.12, 1.12, 1.12], label: "Grey Road Tile Copy Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "f2ee941f-e52c-4137-b12c-46f61bfbad1a", assetId: "road", position: [-1.537, 0, 13.017], rotation: [0, 0, 0], scale: [1.12, 1.12, 1.12], label: "Grey Road Tile Copy Copy Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "de363e5f-0580-4769-8d97-9970434a6111", assetId: "road", position: [-1.526, 0, 14.619], rotation: [0, 0, 0], scale: [1.12, 1.12, 1.12], label: "Grey Road Tile Copy Copy Copy Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "4b0ddd31-e421-4875-85ba-4fcddb81e31e", assetId: "path-stone", position: [0.952, 0, -0.767], rotation: [0, 2.358, 0], scale: [1.129, 0.202, 0.702], label: "Cream Path Tile", metadata: { buildCost: 0 } },
  { id: "15407e50-5e30-4751-a2fb-d9925bc1351f", assetId: "path-stone", position: [-0.854, 0, -1.837], rotation: [0, 2.882, 0], scale: [1.129, 0.202, 0.702], label: "Cream Path Tile Copy", metadata: { buildCost: 0 } },
  { id: "9e739eaa-f5e3-4543-bc14-c3c8040545d3", assetId: "path-stone", position: [-3.209, 0, -1.513], rotation: [0, 3.668, 0], scale: [1.129, 0.202, 0.702], label: "Cream Path Tile Copy Copy", metadata: { buildCost: 0 } },
  { id: "847bdaac-c6d7-4364-8727-bb967944a39d", assetId: "path-stone", position: [-4.556, 0, 0.373], rotation: [0, 4.454, 0], scale: [1.129, 0.202, 0.702], label: "Cream Path Tile Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "b57e0b8b-5d39-44ad-beaf-2652f5a7c2ed", assetId: "path-stone", position: [-4.336, 0, 2.649], rotation: [0, 5.24, 0], scale: [1.129, 0.202, 0.702], label: "Cream Path Tile Copy Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "b79fa07c-513b-48e6-b1c5-f3f674ccfd27", assetId: "path-stone", position: [-2.806, 0, 4.062], rotation: [0, 5.764, 0], scale: [1.008, 0.18, 0.627], label: "Cream Path Tile Copy Copy Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "49d81d7f-167e-487c-aa7c-0abae8ca45b5", assetId: "path-stone", position: [-0.219, 0, 4.286], rotation: [0, 6.55, 0], scale: [1.008, 0.18, 0.627], label: "Cream Path Tile Copy Copy Copy Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "5ecaf6aa-12f8-4b2c-9ca0-854d4500df43", assetId: "path-stone", position: [1.6, 0, 1.175], rotation: [0, 4.716, 0], scale: [1.129, 0.202, 0.702], label: "Cream Path Tile Copy", metadata: { buildCost: 0 } },
  { id: "55fbb9a2-50f4-48e7-b5aa-8f4395249129", assetId: "path-stone", position: [1.094, 0, 3.09], rotation: [0, 4.192, 0], scale: [1.008, 0.18, 0.627], label: "Cream Path Tile Copy Copy", metadata: { buildCost: 0 } },
  { id: "a9f0d57d-88ee-44ca-bcbf-e62487898029", assetId: "floor-stone", position: [2.934, 0, 3.814], rotation: [0, 0, 0], scale: [1, 1, 1], label: "Brown Plaza Tile", metadata: { buildCost: 0 } },
  { id: "cf8e81bf-c7fd-41fe-90ec-346c18eff07d", assetId: "floor-stone", position: [3.918, 0, 3.815], rotation: [0, 0, 0], scale: [1, 1, 1], label: "Brown Plaza Tile Copy", metadata: { buildCost: 0 } },
  { id: "a1f8c4f9-427d-48fe-a009-99e507c125ae", assetId: "floor-stone", position: [4.876, 0, 3.822], rotation: [0, 0, 0], scale: [1, 1, 1], label: "Brown Plaza Tile Copy Copy", metadata: { buildCost: 0 } },
  { id: "c2a70cc2-07e8-4c94-9efa-28177ecefac1", assetId: "floor-stone", position: [2.976, 0, 2.848], rotation: [0, 0, 0], scale: [1, 1, 1], label: "Brown Plaza Tile Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "dc27dc1f-0409-4cbb-9b41-635b9778ff5c", assetId: "floor-stone", position: [3.948, 0, 2.858], rotation: [0, 0, 0], scale: [1, 1, 1], label: "Brown Plaza Tile Copy Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "8e689555-7fbf-4331-bede-7d74c95ab126", assetId: "floor-stone", position: [4.884, 0, 2.858], rotation: [0, 0, 0], scale: [1, 1, 1], label: "Brown Plaza Tile Copy Copy Copy Copy Copy", metadata: { buildCost: 0 } },
  { id: "b10c7c16-b044-431d-8441-e76924aec768", assetId: "canal", position: [-35.89733386065632, 0, -11.348301808778803], rotation: [0, 0, 0], scale: [0.000003, 0.000003, 0.000003], label: "Canal", metadata: { buildCost: 0 } },
  { id: "86dc027b-e72c-46f8-ba8b-d61e2238572f", assetId: "animated-smoke", position: [-35.376, 0, 8.636], rotation: [0, 0, 0], scale: [1, 1, 1], label: "Animated Smoke", metadata: { buildCost: 0, opacity: 1 } },
  { id: "8185dc99-3469-4165-b59d-b9b15dcb9537", assetId: "waterfall", position: [-53.221, -8.6, -38.65], rotation: [0, 0, 0], scale: [2, 2, 2], label: "Waterfall", metadata: { buildCost: 0 } },
  { id: "ff8b07dd-719f-43d3-bf23-3b4e47cae082", assetId: "pond", position: [-49.666, -0.69, -8.759], rotation: [0, 1.8325957145940461, 0], scale: [2, 2, 2], label: "Pond", metadata: { buildCost: 0 } },
  { id: "87be2fe5-1835-471b-85b5-1da96b4031b9", assetId: "river-flow", position: [-52.537, -0.1, -24.081], rotation: [0, 5.323254218582705, 0], scale: [3, 3, 3], label: "River Flow", metadata: { buildCost: 0 } },
  { id: "5f802b4c-c71b-433e-98d3-3976b2860956", assetId: "river-flow", position: [-50.267, -0.1, -24.354], rotation: [0, -0.9599310885968813, 0], scale: [3, 3, 3], label: "River Flow", metadata: { buildCost: 0 } },
  { id: "e5dd81b6-94a1-4f88-99ba-5b9aa4f83a05", assetId: "animated-smoke", position: [-34.907, 0, 9.531], rotation: [0, 1.9198621771937625, 0], scale: [1, 1, 1], label: "Animated Smoke", metadata: { buildCost: 0, opacity: 1 } },
  { id: "176b8d56-19f7-4c31-8cf1-30f83900e958", assetId: "animated-smoke", position: [-35.17, 1.2, 8.027], rotation: [0, 2.2689280275926285, 0], scale: [1.5, 1.5, 1.5], label: "Animated Smoke", metadata: { buildCost: 0, opacity: 1 } },
  { id: "1cc7e03a-9b59-478a-9c6c-390a68d9ac0d", assetId: "river-flow", position: [-27.489, -0.2, 36.321], rotation: [0, 0.7853981633974483, 0], scale: [4, 4, 4], label: "River Flow", metadata: { buildCost: 0 } },
  { id: "a1c8e304-9d4d-4b21-a900-83c7f09986b0", assetId: "river-flow", position: [-48.008, -0.1, 59.824], rotation: [0, 1.0471975511965976, 0], scale: [2, 2, 2], label: "River Flow", metadata: { buildCost: 0 } },
  { id: "975cad6a-e6be-4999-b4ca-a910bbbef08c", assetId: "river-flow", position: [-41.802, -0.1, 50.477], rotation: [0, 0.7853981633974483, 0], scale: [1.3500001, 1.3500001, 1.3500001], label: "River Flow", metadata: { buildCost: 0 } },
] as const satisfies readonly DefaultBuildObject[];

export function cloneDefaultBuildObjects(): DefaultBuildObject[] {
  return DEFAULT_BUILD_OBJECTS.map((object) => ({
    ...object,
    position: [...object.position],
    rotation: [...object.rotation],
    scale: [...object.scale],
    metadata: { ...object.metadata },
  }));
}
