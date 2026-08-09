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
  {
    "id": "e56936b4-b514-460f-b708-91c6f42a116a",
    "assetId": "wooden-deer",
    "position": [
      -5.305,
      0,
      8.834
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      3,
      3,
      3
    ],
    "label": "Wooden Deer",
    "metadata": {
      "buildCost": 2
    }
  },
  {
    "id": "24c0bbfc-00b1-4b6b-85ac-85ee7ee200a3",
    "assetId": "road",
    "position": [
      -1.568,
      0,
      4.813
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1.12,
      1.12,
      1.12
    ],
    "label": "Grey Road Tile",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "14bad554-8765-449c-9d63-e748941b0040",
    "assetId": "road",
    "position": [
      -1.549,
      0,
      6.51
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1.12,
      1.12,
      1.12
    ],
    "label": "Grey Road Tile 1",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grey Road Tile"
    }
  },
  {
    "id": "4e0a0402-8bc6-4385-a007-eabbbdbff825",
    "assetId": "road",
    "position": [
      -1.556,
      0,
      8.149
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1.12,
      1.12,
      1.12
    ],
    "label": "Grey Road Tile 2",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grey Road Tile"
    }
  },
  {
    "id": "a6b64773-bebf-4add-9bec-c324af19d735",
    "assetId": "road",
    "position": [
      -1.545,
      0,
      9.86
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1.12,
      1.12,
      1.12
    ],
    "label": "Grey Road Tile 3",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grey Road Tile"
    }
  },
  {
    "id": "5344e449-a576-4242-9fe1-9ba455a141f3",
    "assetId": "road",
    "position": [
      -1.542,
      0,
      11.514
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1.12,
      1.12,
      1.12
    ],
    "label": "Grey Road Tile 4",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grey Road Tile"
    }
  },
  {
    "id": "f2ee941f-e52c-4137-b12c-46f61bfbad1a",
    "assetId": "road",
    "position": [
      -1.537,
      0,
      13.017
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1.12,
      1.12,
      1.12
    ],
    "label": "Grey Road Tile 5",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grey Road Tile"
    }
  },
  {
    "id": "de363e5f-0580-4769-8d97-9970434a6111",
    "assetId": "road",
    "position": [
      -1.526,
      0,
      14.619
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1.12,
      1.12,
      1.12
    ],
    "label": "Grey Road Tile 6",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grey Road Tile"
    }
  },
  {
    "id": "4b0ddd31-e421-4875-85ba-4fcddb81e31e",
    "assetId": "path-stone",
    "position": [
      0.952,
      0,
      -0.767
    ],
    "rotation": [
      0,
      2.358,
      0
    ],
    "scale": [
      1.129,
      0.202,
      0.702
    ],
    "label": "Cream Path Tile",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "15407e50-5e30-4751-a2fb-d9925bc1351f",
    "assetId": "path-stone",
    "position": [
      -0.854,
      0,
      -1.837
    ],
    "rotation": [
      0,
      2.882,
      0
    ],
    "scale": [
      1.129,
      0.202,
      0.702
    ],
    "label": "Cream Path Tile 1",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "9e739eaa-f5e3-4543-bc14-c3c8040545d3",
    "assetId": "path-stone",
    "position": [
      -3.209,
      0,
      -1.513
    ],
    "rotation": [
      0,
      3.668,
      0
    ],
    "scale": [
      1.129,
      0.202,
      0.702
    ],
    "label": "Cream Path Tile 2",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "847bdaac-c6d7-4364-8727-bb967944a39d",
    "assetId": "path-stone",
    "position": [
      -4.556,
      0,
      0.373
    ],
    "rotation": [
      0,
      4.454,
      0
    ],
    "scale": [
      1.129,
      0.202,
      0.702
    ],
    "label": "Cream Path Tile 3",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "b57e0b8b-5d39-44ad-beaf-2652f5a7c2ed",
    "assetId": "path-stone",
    "position": [
      -4.336,
      0,
      2.649
    ],
    "rotation": [
      0,
      5.24,
      0
    ],
    "scale": [
      1.129,
      0.202,
      0.702
    ],
    "label": "Cream Path Tile 4",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "b79fa07c-513b-48e6-b1c5-f3f674ccfd27",
    "assetId": "path-stone",
    "position": [
      -2.806,
      0,
      4.062
    ],
    "rotation": [
      0,
      5.764,
      0
    ],
    "scale": [
      1.008,
      0.18,
      0.627
    ],
    "label": "Cream Path Tile 5",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "49d81d7f-167e-487c-aa7c-0abae8ca45b5",
    "assetId": "path-stone",
    "position": [
      -0.219,
      0,
      4.286
    ],
    "rotation": [
      0,
      6.55,
      0
    ],
    "scale": [
      1.008,
      0.18,
      0.627
    ],
    "label": "Cream Path Tile 6",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "5ecaf6aa-12f8-4b2c-9ca0-854d4500df43",
    "assetId": "path-stone",
    "position": [
      1.6,
      0,
      1.175
    ],
    "rotation": [
      0,
      4.716,
      0
    ],
    "scale": [
      1.129,
      0.202,
      0.702
    ],
    "label": "Cream Path Tile 7",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "55fbb9a2-50f4-48e7-b5aa-8f4395249129",
    "assetId": "path-stone",
    "position": [
      1.094,
      0,
      3.09
    ],
    "rotation": [
      0,
      4.192,
      0
    ],
    "scale": [
      1.008,
      0.18,
      0.627
    ],
    "label": "Cream Path Tile 8",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "a9f0d57d-88ee-44ca-bcbf-e62487898029",
    "assetId": "floor-stone",
    "position": [
      2.934,
      0,
      3.814
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Brown Plaza Tile",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "cf8e81bf-c7fd-41fe-90ec-346c18eff07d",
    "assetId": "floor-stone",
    "position": [
      3.918,
      0,
      3.815
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Brown Plaza Tile 1",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Brown Plaza Tile"
    }
  },
  {
    "id": "a1f8c4f9-427d-48fe-a009-99e507c125ae",
    "assetId": "floor-stone",
    "position": [
      4.876,
      0,
      3.822
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Brown Plaza Tile 2",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Brown Plaza Tile"
    }
  },
  {
    "id": "c2a70cc2-07e8-4c94-9efa-28177ecefac1",
    "assetId": "floor-stone",
    "position": [
      2.976,
      0,
      2.848
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Brown Plaza Tile 3",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Brown Plaza Tile"
    }
  },
  {
    "id": "dc27dc1f-0409-4cbb-9b41-635b9778ff5c",
    "assetId": "floor-stone",
    "position": [
      3.948,
      0,
      2.858
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Brown Plaza Tile 4",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Brown Plaza Tile"
    }
  },
  {
    "id": "8e689555-7fbf-4331-bede-7d74c95ab126",
    "assetId": "floor-stone",
    "position": [
      4.884,
      0,
      2.858
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Brown Plaza Tile 5",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Brown Plaza Tile"
    }
  },
  {
    "id": "86dc027b-e72c-46f8-ba8b-d61e2238572f",
    "assetId": "animated-smoke",
    "position": [
      -35.376,
      0,
      8.636
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Animated Smoke",
    "metadata": {
      "buildCost": 0,
      "opacity": 1
    }
  },
  {
    "id": "8185dc99-3469-4165-b59d-b9b15dcb9537",
    "assetId": "waterfall",
    "position": [
      -51.459,
      -10.2,
      -39.15
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.19,
      0.19,
      0.19
    ],
    "label": "Waterfall",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "ff8b07dd-719f-43d3-bf23-3b4e47cae082",
    "assetId": "pond",
    "position": [
      -47.094,
      -0.99,
      -11.122
    ],
    "rotation": [
      0,
      1.8325957145940461,
      0
    ],
    "scale": [
      0.1,
      0.1,
      0.1
    ],
    "label": "Pond",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "87be2fe5-1835-471b-85b5-1da96b4031b9",
    "assetId": "river-flow",
    "position": [
      -52.537,
      -0.1,
      -24.081
    ],
    "rotation": [
      0,
      5.323254218582705,
      0
    ],
    "scale": [
      3,
      3,
      3
    ],
    "label": "River Flow",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "5f802b4c-c71b-433e-98d3-3976b2860956",
    "assetId": "river-flow",
    "position": [
      -50.267,
      -0.1,
      -24.354
    ],
    "rotation": [
      0,
      -0.9599310885968813,
      0
    ],
    "scale": [
      3,
      3,
      3
    ],
    "label": "River Flow",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "e5dd81b6-94a1-4f88-99ba-5b9aa4f83a05",
    "assetId": "animated-smoke",
    "position": [
      -34.907,
      0,
      9.531
    ],
    "rotation": [
      0,
      1.9198621771937625,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Animated Smoke",
    "metadata": {
      "buildCost": 0,
      "opacity": 1
    }
  },
  {
    "id": "176b8d56-19f7-4c31-8cf1-30f83900e958",
    "assetId": "animated-smoke",
    "position": [
      -35.17,
      1.2,
      8.027
    ],
    "rotation": [
      0,
      2.2689280275926285,
      0
    ],
    "scale": [
      1.5,
      1.5,
      1.5
    ],
    "label": "Animated Smoke",
    "metadata": {
      "buildCost": 0,
      "opacity": 1
    }
  },
  {
    "id": "1cc7e03a-9b59-478a-9c6c-390a68d9ac0d",
    "assetId": "river-flow",
    "position": [
      -27.489,
      -0.2,
      36.321
    ],
    "rotation": [
      0,
      0.7853981633974483,
      0
    ],
    "scale": [
      4,
      4,
      4
    ],
    "label": "River Flow",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "a1c8e304-9d4d-4b21-a900-83c7f09986b0",
    "assetId": "river-flow",
    "position": [
      -48.008,
      -0.1,
      59.824
    ],
    "rotation": [
      0,
      1.0471975511965976,
      0
    ],
    "scale": [
      2,
      2,
      2
    ],
    "label": "River Flow",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "975cad6a-e6be-4999-b4ca-a910bbbef08c",
    "assetId": "river-flow",
    "position": [
      -41.802,
      -0.1,
      50.477
    ],
    "rotation": [
      0,
      0.7853981633974483,
      0
    ],
    "scale": [
      1.3500001,
      1.3500001,
      1.3500001
    ],
    "label": "River Flow",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "3772ff23-6d63-4330-93ed-cf61e49f0564",
    "assetId": "stone-path-straight",
    "position": [
      31.082,
      -2,
      9.386
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "f85e36b7-29da-4616-988c-f05014fcc7b3",
    "assetId": "grass-floor",
    "position": [
      40.025,
      -5.6,
      8.962
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      2,
      2,
      2
    ],
    "label": "Grass Floor",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "044fc524-4904-46f7-8ba3-addcd0dba943",
    "assetId": "grass-floor",
    "position": [
      39.721,
      -4,
      31.636
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      2,
      2,
      2
    ],
    "label": "Grass Floor 3",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grass Floor"
    }
  },
  {
    "id": "60a63ed8-6351-400c-9f75-206733b482c2",
    "assetId": "stone-path-straight",
    "position": [
      31.08,
      -2,
      3.44
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 1",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "27d04938-5a7f-49f8-84df-0068505f595a",
    "assetId": "stone-path-straight",
    "position": [
      31.085,
      -2,
      15.347
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 2",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "c9eecbcb-5cfc-4317-9344-10fc191ab984",
    "assetId": "stone-path-straight",
    "position": [
      31.09,
      -2,
      21.341
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 3",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "2ac0d5c9-c780-4849-bc3c-3d47838326d0",
    "assetId": "stone-path-straight",
    "position": [
      31.087,
      -2,
      27.306
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 4",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "51694ef3-3710-4725-b978-702208bf5f40",
    "assetId": "stone-path-straight",
    "position": [
      31.12,
      -2,
      33.267
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 5",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "865cf7cf-a516-45ba-8e6a-b5bdc491c35a",
    "assetId": "stone-path-straight",
    "position": [
      31.119,
      -2,
      39.203
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 6",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "c8182f28-2274-439a-90ca-be4d1b389317",
    "assetId": "railway",
    "position": [
      31.009,
      -1.7,
      53.675
    ],
    "rotation": [
      0,
      1.5707963267948966,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Railway",
    "metadata": {}
  },
  {
    "id": "3e820d63-ee3e-4040-ac4d-ae3a060cdc0f",
    "assetId": "railway",
    "position": [
      25.127,
      -1.7,
      53.691
    ],
    "rotation": [
      0,
      1.5707963267948966,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Railway",
    "metadata": {}
  },
  {
    "id": "d1dc9e74-b35d-4346-8a3c-9497f7f83ac2",
    "assetId": "train-station-floor",
    "position": [
      51.883,
      0,
      47.297
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1.2,
      1.2,
      1.2
    ],
    "label": "Station Platform",
    "metadata": {}
  },
  {
    "id": "3c2f6009-d44c-4f85-a528-e7b768dd7915",
    "assetId": "stone-path-straight",
    "position": [
      31.132,
      -2,
      45.219
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 7",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "4475aa8e-68a0-45de-87bf-2f03435d4916",
    "assetId": "railway",
    "position": [
      19.133,
      -1.7,
      53.693
    ],
    "rotation": [
      0,
      1.5707963267948966,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Railway 1",
    "metadata": {
      "copyBaseLabel": "Railway"
    }
  },
  {
    "id": "e4f2a192-4751-462b-b11f-71a6ffaac183",
    "assetId": "railway",
    "position": [
      13.193,
      -1.7,
      53.679
    ],
    "rotation": [
      0,
      1.5707963267948966,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Railway 2",
    "metadata": {
      "copyBaseLabel": "Railway"
    }
  },
  {
    "id": "6cd8cc18-ad74-4630-b09a-ddcf6a310f14",
    "assetId": "railway",
    "position": [
      7.247,
      -1.7,
      53.669
    ],
    "rotation": [
      0,
      1.5707963267948966,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Railway 3",
    "metadata": {
      "copyBaseLabel": "Railway"
    }
  },
  {
    "id": "272cd932-f8de-439b-89ed-a6bb23e882a2",
    "assetId": "railway-tunnel",
    "position": [
      4.072,
      0,
      53.664
    ],
    "rotation": [
      0,
      1.7453292519943295,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Railway Tunnel",
    "metadata": {}
  },
  {
    "id": "aecd29d2-feb7-4716-9180-b6076cf2de31",
    "assetId": "railway-tunnel",
    "position": [
      -2.805,
      0,
      58.549
    ],
    "rotation": [
      0,
      2.6179938779914944,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Railway Tunnel 1",
    "metadata": {
      "copyBaseLabel": "Railway Tunnel"
    }
  },
  {
    "id": "b63cf5ed-a1c5-4eea-ba11-cc8661ce1751",
    "assetId": "railway-tunnel",
    "position": [
      -5.325,
      0,
      66.882
    ],
    "rotation": [
      0,
      2.9670597283903604,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Railway Tunnel 2",
    "metadata": {
      "copyBaseLabel": "Railway Tunnel"
    }
  },
  {
    "id": "4b46aaaa-80a5-421b-8409-ba61df26e06b",
    "assetId": "stone-path-end",
    "position": [
      37.066,
      -2,
      -2.489
    ],
    "rotation": [
      0,
      4.71238898038469,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path End",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "974f63ed-12f2-4ee9-9ff6-b080bd408912",
    "assetId": "stone-path-end",
    "position": [
      26.575,
      -2,
      -2.46
    ],
    "rotation": [
      0,
      1.5707963267948966,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path End 1",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path End"
    }
  },
  {
    "id": "2ef115c4-9e3b-4fb4-8832-99e6e4507afe",
    "assetId": "stone-path-stairs",
    "position": [
      31.111,
      0,
      -14.488
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Stairs",
    "metadata": {
      "buildCost": 0,
      "gameplayCollider": {
        "mode": "ramp",
        "width": 5.35,
        "depth": 6,
        "height": 2,
        "offset": [0, 2, 0],
        "rampDirection": -1
      }
    }
  },
  {
    "id": "5ca6e00f-874a-497a-aaca-f72d6105f6ec",
    "assetId": "stone-path-stairs",
    "position": [
      31.105,
      -2,
      -8.484
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Stairs 1",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Stairs",
      "gameplayCollider": {
        "mode": "ramp",
        "width": 5.35,
        "depth": 6,
        "height": 2,
        "offset": [0, 2, 0],
        "rampDirection": -1
      }
    }
  },
  {
    "id": "bfe43b40-8fa6-490c-9e9f-803b7ee83b8d",
    "assetId": "hot-air-balloon-blue",
    "position": [
      30.565,
      2.4,
      -19.214
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.9,
      0.9,
      0.9
    ],
    "label": "Blue Hot Air Balloon",
    "metadata": {}
  },
  {
    "id": "8740e40b-b1e7-4d10-a918-c54974151a00",
    "assetId": "hot-air-balloon-red",
    "position": [
      21.541,
      0.2,
      -24.32
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.9,
      0.9,
      0.9
    ],
    "label": "Red Hot Air Balloon",
    "metadata": {}
  },
  {
    "id": "21d735cf-2ba7-4ef5-a30f-69b9547fa325",
    "assetId": "water-floor",
    "position": [
      -47.437,
      -3,
      -11.257
    ],
    "rotation": [
      0,
      0.3490658503988659,
      0
    ],
    "scale": [
      3,
      3,
      3
    ],
    "label": "Water Floor",
    "metadata": {
      "buildCost": 0
    }
  }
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
const DEFAULT_BUILD_OBJECT_IDS = new Set<string>(DEFAULT_BUILD_OBJECTS.map((object) => object.id));

export function isDefaultBuildObjectId(id: string) {
  return DEFAULT_BUILD_OBJECT_IDS.has(id);
}

export function getDefaultBuildObject(id: string): DefaultBuildObject | undefined {
  const object = DEFAULT_BUILD_OBJECTS.find((candidate) => candidate.id === id);
  if (!object) return undefined;
  return {
    ...object,
    position: [...object.position],
    rotation: [...object.rotation],
    scale: [...object.scale],
    metadata: { ...object.metadata },
  };
}
