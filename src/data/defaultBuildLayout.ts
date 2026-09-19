import type { AssetId } from "./assets";
import type { Vec3 } from "../types";

export type DefaultBuildObject = {
  scene?: import("../game/sceneIds").SceneId;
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
      "buildCost": 2,
      "gameplayCollider": {
        "mode": "block",
        "width": 1,
        "depth": 1,
        "height": 2,
        "offset": [
          0,
          0,
          0
        ],
        "rampDirection": -1
      }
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
      "copyBaseLabel": "Stone Path Straight",
      "gameplayCollider": {
        "mode": "platform",
        "width": 2,
        "depth": 1,
        "height": 0.1,
        "offset": [
          0,
          0,
          0
        ],
        "rampDirection": -1
      }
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
    "metadata": {
      "gameplayCollider": {
        "mode": "platform",
        "width": 7,
        "depth": 3.5,
        "height": 0.6,
        "offset": [
          0,
          0,
          -0.3
        ],
        "rampDirection": -1
      }
    }
  },
  {
    "id": "3c2f6009-d44c-4f85-a528-e7b768dd7915",
    "assetId": "stone-path-straight",
    "position": [
      25.143,
      -2,
      45.141
    ],
    "rotation": [
      0,
      -1.572,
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
        "offset": [
          0,
          2,
          0
        ],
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
        "offset": [
          0,
          2,
          0
        ],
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
  },
  {
    "id": "9189275e-9045-40f1-974b-9749be17540d",
    "assetId": "custom-model",
    "position": [
      25.97649096669271,
      0,
      39.53029497926552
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
    "label": "Balloon Stand",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Balloon Stand",
      "modelUrl": "/models/custom/new/Balloon_Stand.glb"
    }
  },
  {
    "id": "0f75637d-219d-4cf0-9f1d-5e278b776d84",
    "assetId": "stone-path-corner",
    "position": [
      31.109,
      -2,
      45.133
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
    "label": "Stone Path Corner",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "a074621f-95d9-4dbe-994a-009762f42fb2",
    "assetId": "stone-path-straight",
    "position": [
      19.275,
      -2,
      45.163
    ],
    "rotation": [
      0,
      -1.572,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 8",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "f8a8c379-20ec-46d0-9b2a-71fc29e6fafc",
    "assetId": "stone-path-straight",
    "position": [
      13.337,
      -2,
      45.179
    ],
    "rotation": [
      0,
      -1.572,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 9",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "4a4f9a9d-e4f1-4b07-9415-ba6c43233f9c",
    "assetId": "stone-path-straight",
    "position": [
      7.4,
      -2,
      45.13
    ],
    "rotation": [
      0,
      -1.572,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 10",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "7fdbdfae-4245-4989-a90b-ff0ecb98db08",
    "assetId": "stone-path-straight",
    "position": [
      1.392,
      -2,
      45.146
    ],
    "rotation": [
      0,
      -1.572,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Stone Path Straight 11",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Stone Path Straight"
    }
  },
  {
    "id": "4c68b468-6dbb-4470-8f86-48536ef14fae",
    "assetId": "stone-path-end",
    "position": [
      -4.279,
      -2,
      45.117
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
    "label": "Stone Path End",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "69f01fd9-631b-4039-aaca-d3d11c3faeda",
    "assetId": "grass-floor",
    "position": [
      -4.284,
      -2,
      39.246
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
    "label": "Grass Floor",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "fe5a7e33-965e-401f-98ac-3ba6d0434a78",
    "assetId": "grass-floor",
    "position": [
      1.66,
      -2,
      39.167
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
    "label": "Grass Floor 4",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grass Floor"
    }
  },
  {
    "id": "00817873-7e37-4fce-a4a4-3195e804244b",
    "assetId": "grass-floor",
    "position": [
      7.629,
      -2,
      39.193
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
    "label": "Grass Floor 5",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grass Floor"
    }
  },
  {
    "id": "4e7ddbe4-1833-4e97-9246-0f03fc03e33d",
    "assetId": "grass-floor",
    "position": [
      12.633,
      -2,
      39.2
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
    "label": "Grass Floor 6",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grass Floor"
    }
  },
  {
    "id": "90836630-e992-4c73-8cc0-d8221d365f19",
    "assetId": "grass-floor",
    "position": [
      12.622,
      -2,
      33.241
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
    "label": "Grass Floor 7",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grass Floor"
    }
  },
  {
    "id": "15f523db-8f54-4503-99e2-c995417c2e2c",
    "assetId": "grass-floor",
    "position": [
      6.64,
      -2,
      33.241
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
    "label": "Grass Floor 8",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grass Floor"
    }
  },
  {
    "id": "422cb09b-68d6-45e4-a34f-8cb69e65a056",
    "assetId": "grass-floor",
    "position": [
      0.798,
      -2,
      33.229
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
    "label": "Grass Floor 9",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grass Floor"
    }
  },
  {
    "id": "6814093a-e8c0-4d7a-bb24-3e619d6bbdc7",
    "assetId": "grass-floor",
    "position": [
      -4.265,
      -2,
      33.238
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
    "label": "Grass Floor 10",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Grass Floor"
    }
  },
  {
    "id": "c635fd5b-3474-44ac-a681-128f954a9b12",
    "assetId": "custom-model",
    "position": [
      19.991,
      0,
      29.45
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
    "label": "House 1Room Blue",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "House 1Room Blue",
      "modelUrl": "/models/custom/new/House_1Room_Blue.glb",
      "gameplayCollider": {
        "mode": "block",
        "width": 3,
        "depth": 3,
        "height": 2,
        "offset": [
          0,
          0,
          0
        ],
        "rampDirection": -1
      }
    }
  },
  {
    "id": "297c69c4-bf18-4e5c-a4a4-ea3a4659c0a6",
    "assetId": "custom-model",
    "position": [
      19.938,
      0,
      34.155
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
    "label": "House 1Room Pink",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "House 1Room Pink",
      "modelUrl": "/models/custom/new/House_1Room_Pink.glb",
      "gameplayCollider": {
        "mode": "block",
        "width": 3,
        "depth": 2,
        "height": 2,
        "offset": [
          0,
          0,
          0
        ],
        "rampDirection": -1
      }
    }
  },
  {
    "id": "d887d72a-bddc-49d5-bc75-80cedc5f1bef",
    "assetId": "custom-model",
    "position": [
      19.692,
      0,
      38.867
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
    "label": "House 1Room Yellow",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "House 1Room Yellow",
      "modelUrl": "/models/custom/new/House_1Room_Yellow.glb",
      "gameplayCollider": {
        "mode": "block",
        "width": 3,
        "depth": 3,
        "height": 2,
        "offset": [
          0,
          0,
          0
        ],
        "rampDirection": -1
      }
    }
  },
  {
    "id": "7a68fe40-583f-4307-980c-8cf9de7f6bba",
    "assetId": "path-stone",
    "position": [
      17.721,
      0,
      34.136
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.9,
      0.08,
      0.56
    ],
    "label": "Cream Path Tile",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "dbee32a7-e832-44d3-a109-a8dacecef58a",
    "assetId": "path-stone",
    "position": [
      16.524,
      0,
      34.097
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.9,
      0.08,
      0.56
    ],
    "label": "Cream Path Tile 9",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "b8f97a84-ee71-450d-bdf2-0be99ad90b7b",
    "assetId": "path-stone",
    "position": [
      17.437,
      0,
      38.837
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.9,
      0.08,
      0.56
    ],
    "label": "Cream Path Tile 10",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "db2d4d79-7534-4e2b-a731-4635f5bcb106",
    "assetId": "path-stone",
    "position": [
      16.546,
      0,
      38.826
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.9,
      0.08,
      0.56
    ],
    "label": "Cream Path Tile 11",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "2d5aefe0-db89-4f56-9211-01b292657382",
    "assetId": "path-stone",
    "position": [
      16.569,
      0,
      29.49
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.9,
      0.08,
      0.56
    ],
    "label": "Cream Path Tile 12",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "0e7e2541-873a-4538-bea3-67f8fb0f1c22",
    "assetId": "path-stone",
    "position": [
      17.712,
      0,
      29.46
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.9,
      0.08,
      0.56
    ],
    "label": "Cream Path Tile 13",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Cream Path Tile"
    }
  },
  {
    "id": "a1d1fb58-f766-4bae-897a-91e2f7fba23a",
    "assetId": "path-stone-glb",
    "position": [
      15.253,
      -0.16,
      38.994
    ],
    "rotation": [
      0,
      1.605702911834783,
      0
    ],
    "scale": [
      5,
      5,
      5
    ],
    "label": "Small Stone Path",
    "metadata": {
      "buildCost": 0
    }
  },
  {
    "id": "fa851a45-ca7c-4fa4-b64b-bb9a2095df5e",
    "assetId": "path-stone-glb",
    "position": [
      15.189,
      -0.16,
      33.746
    ],
    "rotation": [
      0,
      1.605702911834783,
      0
    ],
    "scale": [
      5,
      5,
      5
    ],
    "label": "Small Stone Path 1",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Small Stone Path"
    }
  },
  {
    "id": "c556b5e4-9d43-4e19-bdfd-4b40c27cf58c",
    "assetId": "path-stone-glb",
    "position": [
      11.453,
      -0.16,
      30.692
    ],
    "rotation": [
      0,
      3.159045946109736,
      0
    ],
    "scale": [
      5,
      5,
      5
    ],
    "label": "Small Stone Path 2",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Small Stone Path"
    }
  },
  {
    "id": "2424ea7c-f03d-4bb1-b533-5a9a9bb794e8",
    "assetId": "path-stone-glb",
    "position": [
      4.59,
      -0.16,
      30.654
    ],
    "rotation": [
      0,
      3.159045946109736,
      0
    ],
    "scale": [
      5,
      5,
      5
    ],
    "label": "Small Stone Path 3",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Small Stone Path"
    }
  },
  {
    "id": "c7bbbf91-f737-4d18-b9b8-b4a922fb6b42",
    "assetId": "path-stone-glb",
    "position": [
      -2.021,
      -0.16,
      30.627
    ],
    "rotation": [
      0,
      3.159045946109736,
      0
    ],
    "scale": [
      5,
      5,
      5
    ],
    "label": "Small Stone Path 4",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Small Stone Path"
    }
  },
  {
    "id": "11bb48e8-72aa-4ab5-a662-910756dbb8ba",
    "assetId": "path-stone-glb",
    "position": [
      -6.706,
      -0.22,
      35.109
    ],
    "rotation": [
      0,
      1.53588974175501,
      0
    ],
    "scale": [
      7,
      7,
      7
    ],
    "label": "Small Stone Path 5",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Small Stone Path"
    }
  },
  {
    "id": "2906a18b-6f22-4fde-b609-4579d3c331a0",
    "assetId": "path-stone-glb",
    "position": [
      -6.762,
      -0.22,
      41.838
    ],
    "rotation": [
      0,
      1.53588974175501,
      0
    ],
    "scale": [
      7,
      7,
      7
    ],
    "label": "Small Stone Path 6",
    "metadata": {
      "buildCost": 0,
      "copyBaseLabel": "Small Stone Path"
    }
  },
  {
    "id": "af77ab9f-fe42-428d-aa62-6eb911ffb1d9",
    "assetId": "custom-model",
    "position": [
      -3.593,
      0,
      33.445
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
    "label": "Fence Field",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Fence Field",
      "modelUrl": "/models/custom/new/Fence_Field.glb"
    }
  },
  {
    "id": "69a7ec01-0458-43d5-a8fa-daa31cd12a3a",
    "assetId": "custom-model",
    "position": [
      -4.804,
      0,
      32.004
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.7,
      0.7,
      0.7
    ],
    "label": "Field",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Field",
      "modelUrl": "/models/custom/new/Field.glb"
    }
  },
  {
    "id": "cf047965-68f8-40b6-98ef-8f0bccc00eb9",
    "assetId": "custom-model",
    "position": [
      -4.658,
      0,
      41.074
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.8,
      0.8,
      0.8
    ],
    "label": "Crops Corn",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Crops Corn",
      "modelUrl": "/models/custom/new/Crops_Corn.glb"
    }
  },
  {
    "id": "ae3a5e53-dd53-450a-9e5e-89e66b68eea5",
    "assetId": "custom-model",
    "position": [
      -3.55,
      0,
      39.743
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
    "label": "Fence Field 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Fence Field",
      "modelUrl": "/models/custom/new/Fence_Field.glb",
      "copyBaseLabel": "Fence Field"
    }
  },
  {
    "id": "64e0d9ae-9a04-47ac-ab14-620d82d1ee24",
    "assetId": "custom-model",
    "position": [
      -4.776,
      0,
      34.53
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.7,
      0.7,
      0.7
    ],
    "label": "Field 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Field",
      "modelUrl": "/models/custom/new/Field.glb",
      "copyBaseLabel": "Field"
    }
  },
  {
    "id": "92301d06-1414-40e3-a029-95718e3a4b7a",
    "assetId": "custom-model",
    "position": [
      -2.453,
      0,
      31.999
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.7,
      0.7,
      0.7
    ],
    "label": "Field 2",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Field",
      "modelUrl": "/models/custom/new/Field.glb",
      "copyBaseLabel": "Field"
    }
  },
  {
    "id": "be78d671-c3d6-48de-ac6e-1ba6eba00b3e",
    "assetId": "custom-model",
    "position": [
      -2.432,
      0,
      34.554
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.7,
      0.7,
      0.7
    ],
    "label": "Field 3",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Field",
      "modelUrl": "/models/custom/new/Field.glb",
      "copyBaseLabel": "Field"
    }
  },
  {
    "id": "b56e0df7-e0bc-42c9-8c7f-8d3b9b1cfc84",
    "assetId": "custom-model",
    "position": [
      -4.655,
      0,
      38.501
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.7,
      0.7,
      0.7
    ],
    "label": "Field 4",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Field",
      "modelUrl": "/models/custom/new/Field.glb",
      "copyBaseLabel": "Field"
    }
  },
  {
    "id": "663cc1bc-73e5-4776-9fad-7cd1b87ead18",
    "assetId": "custom-model",
    "position": [
      -4.666,
      0,
      40.991
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.7,
      0.7,
      0.7
    ],
    "label": "Field 5",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Field",
      "modelUrl": "/models/custom/new/Field.glb",
      "copyBaseLabel": "Field"
    }
  },
  {
    "id": "302d01b7-7e38-479d-8b67-b4fabc428edf",
    "assetId": "custom-model",
    "position": [
      -2.338,
      0,
      40.956
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.7,
      0.7,
      0.7
    ],
    "label": "Field 6",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Field",
      "modelUrl": "/models/custom/new/Field.glb",
      "copyBaseLabel": "Field"
    }
  },
  {
    "id": "bfbd9e7a-4556-48e4-899e-a8ea3d6fc87e",
    "assetId": "custom-model",
    "position": [
      -2.283,
      0,
      38.524
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.7,
      0.7,
      0.7
    ],
    "label": "Field 7",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Field",
      "modelUrl": "/models/custom/new/Field.glb",
      "copyBaseLabel": "Field"
    }
  },
  {
    "id": "891031ab-e06a-4bc2-953c-64626e47cb11",
    "assetId": "custom-model",
    "position": [
      -4.621,
      0,
      38.439
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.8,
      0.8,
      0.8
    ],
    "label": "Crops GreenPlants",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Crops GreenPlants",
      "modelUrl": "/models/custom/new/Crops_GreenPlants.glb"
    }
  },
  {
    "id": "a5821ad8-2c6c-4f51-b32c-fce6dfd7db7a",
    "assetId": "custom-model",
    "position": [
      -2.356,
      0,
      41.087
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.8,
      0.8,
      0.8
    ],
    "label": "Crops GreenPlants 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Crops GreenPlants",
      "modelUrl": "/models/custom/new/Crops_GreenPlants.glb",
      "copyBaseLabel": "Crops GreenPlants"
    }
  },
  {
    "id": "3bec9f3f-e8a4-484e-b33d-a1cf66be8b35",
    "assetId": "custom-model",
    "position": [
      -2.241,
      0,
      38.648
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.8,
      0.8,
      0.8
    ],
    "label": "Crops Corn 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Crops Corn",
      "modelUrl": "/models/custom/new/Crops_Corn.glb",
      "copyBaseLabel": "Crops Corn"
    }
  },
  {
    "id": "26f649ae-3f23-4763-ac5a-0f71cb1b590f",
    "assetId": "custom-model",
    "position": [
      -4.713,
      0,
      34.559
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.8,
      0.8,
      0.8
    ],
    "label": "Crops Beets",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Crops Beets",
      "modelUrl": "/models/custom/new/Crops_Beets.glb"
    }
  },
  {
    "id": "de7e7a28-9901-4d89-953d-f54e5c77caf5",
    "assetId": "custom-model",
    "position": [
      -2.465,
      0,
      32.073
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.8,
      0.8,
      0.8
    ],
    "label": "Crops Wheat",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Crops Wheat",
      "modelUrl": "/models/custom/new/Crops_Wheat.glb"
    }
  },
  {
    "id": "074a18f8-63cf-4029-81ee-4b36e58ceb27",
    "assetId": "custom-model",
    "position": [
      -4.856,
      0,
      32.07
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.8,
      0.8,
      0.8
    ],
    "label": "Crops Wheat 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Crops Wheat",
      "modelUrl": "/models/custom/new/Crops_Wheat.glb",
      "copyBaseLabel": "Crops Wheat"
    }
  },
  {
    "id": "11e73f96-86fb-4ab1-8a9f-361865f12690",
    "assetId": "custom-model",
    "position": [
      -2.369,
      0,
      34.566
    ],
    "rotation": [
      0,
      0,
      0
    ],
    "scale": [
      0.8,
      0.8,
      0.8
    ],
    "label": "Crops Beets 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Crops Beets",
      "modelUrl": "/models/custom/new/Crops_Beets.glb",
      "copyBaseLabel": "Crops Beets"
    }
  },
  {
    "id": "92dac370-32de-4e4d-996e-03e3fd3c7296",
    "assetId": "custom-model",
    "position": [
      3.886,
      0,
      37.888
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
    "label": "Tree Green Big X3Crowns Dark",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Tree Green Big X3Crowns Dark",
      "modelUrl": "/models/custom/new/Tree_Green_Big_x3Crowns_Dark.glb"
    }
  },
  {
    "id": "c6532e7a-1b7d-4835-ab4d-5edca9be101b",
    "assetId": "custom-model",
    "position": [
      7.747,
      0,
      39.654
    ],
    "rotation": [
      0,
      3.141592653589793,
      0
    ],
    "scale": [
      1,
      1,
      1
    ],
    "label": "Windmill Blue",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Windmill Blue",
      "modelUrl": "/models/custom/new/Windmill_Blue.glb",
      "gameplayCollider": {
        "mode": "block",
        "width": 4,
        "depth": 3.5,
        "height": 5,
        "offset": [
          0,
          0,
          0
        ],
        "rampDirection": -1
      }
    }
  },
  {
    "id": "a625bd02-446b-497f-b3ad-bc334248174e",
    "assetId": "custom-model",
    "position": [
      11.437,
      0,
      37.576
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
    "label": "Tree Green Big X3Crowns Dark 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Tree Green Big X3Crowns Dark",
      "modelUrl": "/models/custom/new/Tree_Green_Big_x3Crowns_Dark.glb",
      "copyBaseLabel": "Tree Green Big X3Crowns Dark"
    }
  },
  {
    "id": "bc62b411-b365-4584-9b72-eb9adaafff3b",
    "assetId": "custom-model",
    "position": [
      0.18,
      0,
      30.895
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
    "label": "Latern Path",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Latern Path",
      "modelUrl": "/models/custom/new/Latern_Path.glb"
    }
  },
  {
    "id": "14866a29-c499-4538-807f-7be13d24fce4",
    "assetId": "custom-model",
    "position": [
      5.198,
      0,
      30.952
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
    "label": "Latern Path",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Latern Path",
      "modelUrl": "/models/custom/new/Latern_Path.glb"
    }
  },
  {
    "id": "ab18a319-dd7f-465e-a76c-8cea421016c9",
    "assetId": "custom-model",
    "position": [
      18.19,
      0,
      26.68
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
    "label": "Balloon Stand",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Balloon Stand",
      "modelUrl": "/models/custom/new/Balloon_Stand.glb"
    }
  },
  {
    "id": "1a896ca6-a417-4f98-bfcc-3b627bd6dba1",
    "assetId": "custom-model",
    "position": [
      11.287,
      0,
      38.141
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
    "label": "StoneX1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "StoneX1",
      "modelUrl": "/models/custom/new/StoneX1.glb"
    }
  },
  {
    "id": "46e9ab4c-3061-48df-bab4-ad8a0c750586",
    "assetId": "custom-model",
    "position": [
      4.636,
      0,
      38.669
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
    "label": "StoneX1 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "StoneX1",
      "modelUrl": "/models/custom/new/StoneX1.glb",
      "copyBaseLabel": "StoneX1"
    }
  },
  {
    "id": "db8930bc-9fc6-4747-ae5c-aa7376dd6cf7",
    "assetId": "custom-model",
    "position": [
      9.956,
      0,
      36.913
    ],
    "rotation": [
      0,
      3.141592653589793,
      0
    ],
    "scale": [
      1.5,
      1.5,
      1.5
    ],
    "label": "Decoration FlowerBox",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Decoration FlowerBox",
      "modelUrl": "/models/custom/new/Decoration_FlowerBox.glb"
    }
  },
  {
    "id": "923be56e-138b-48ef-9507-4c6760e59626",
    "assetId": "custom-model",
    "position": [
      5.578,
      0,
      36.907
    ],
    "rotation": [
      0,
      3.141592653589793,
      0
    ],
    "scale": [
      1.5,
      1.5,
      1.5
    ],
    "label": "Decoration FlowerBox 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Decoration FlowerBox",
      "modelUrl": "/models/custom/new/Decoration_FlowerBox.glb",
      "copyBaseLabel": "Decoration FlowerBox"
    }
  },
  {
    "id": "edd0260d-de0c-43fb-b6b8-094f27c5d23d",
    "assetId": "floor-stone",
    "position": [
      8.256,
      0,
      35.769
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
      "buildCost": 0,
      "gameplayCollider": {
        "mode": "platform",
        "width": 1,
        "depth": 1,
        "height": 0.1,
        "offset": [
          -0.5,
          0,
          0.5
        ],
        "rampDirection": -1
      }
    }
  },
  {
    "id": "b0124dd3-ade1-4656-93ad-f9294a3b6dce",
    "assetId": "floor-stone",
    "position": [
      8.253,
      0,
      34.555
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
    "label": "Brown Plaza Tile 6",
    "metadata": {
      "buildCost": 0,
      "gameplayCollider": {
        "mode": "platform",
        "width": 1,
        "depth": 1,
        "height": 0.1,
        "offset": [
          -0.5,
          0,
          0.5
        ],
        "rampDirection": -1
      },
      "copyBaseLabel": "Brown Plaza Tile"
    }
  },
  {
    "id": "bc57dddb-7a04-467d-8201-51bf4dfaa9a8",
    "assetId": "floor-stone",
    "position": [
      8.233,
      0,
      33.13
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
    "label": "Brown Plaza Tile 7",
    "metadata": {
      "buildCost": 0,
      "gameplayCollider": {
        "mode": "platform",
        "width": 1,
        "depth": 1,
        "height": 0.1,
        "offset": [
          -0.5,
          0,
          0.5
        ],
        "rampDirection": -1
      },
      "copyBaseLabel": "Brown Plaza Tile"
    }
  },
  {
    "id": "ca6904eb-f59c-4378-8b3f-829c88c54376",
    "assetId": "floor-stone",
    "position": [
      8.221,
      0,
      31.775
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
    "label": "Brown Plaza Tile 8",
    "metadata": {
      "buildCost": 0,
      "gameplayCollider": {
        "mode": "platform",
        "width": 1,
        "depth": 1,
        "height": 0.1,
        "offset": [
          -0.5,
          0,
          0.5
        ],
        "rampDirection": -1
      },
      "copyBaseLabel": "Brown Plaza Tile"
    }
  },
  {
    "id": "db16b4ab-e515-4d23-901f-548ab03a4da2",
    "assetId": "floor-stone",
    "position": [
      8.211,
      0,
      30.484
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
    "label": "Brown Plaza Tile 9",
    "metadata": {
      "buildCost": 0,
      "gameplayCollider": {
        "mode": "platform",
        "width": 1,
        "depth": 1,
        "height": 0.1,
        "offset": [
          -0.5,
          0,
          0.5
        ],
        "rampDirection": -1
      },
      "copyBaseLabel": "Brown Plaza Tile"
    }
  },
  {
    "id": "d905c43d-f318-43f7-a3f6-b8017075259f",
    "assetId": "light-chain",
    "position": [
      2.835,
      1.5,
      30.679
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
    "label": "Light Chain",
    "metadata": {}
  },
  {
    "id": "96dff075-afe3-4ee9-bd54-0455d13ccb64",
    "assetId": "custom-model",
    "position": [
      10.344,
      0,
      31.01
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
    "label": "Latern Path 1",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Latern Path",
      "modelUrl": "/models/custom/new/Latern_Path.glb",
      "copyBaseLabel": "Latern Path"
    }
  },
  {
    "id": "0542f183-8b36-4baa-9764-8eafcaf9c521",
    "assetId": "custom-model",
    "position": [
      15.171,
      0,
      31.044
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
    "label": "Latern Path 2",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Latern Path",
      "modelUrl": "/models/custom/new/Latern_Path.glb",
      "copyBaseLabel": "Latern Path"
    }
  },
  {
    "id": "993c114e-e34a-4e12-8197-a404849a7f7b",
    "assetId": "light-chain",
    "position": [
      12.857,
      1.5,
      30.922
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
    "label": "Light Chain 2",
    "metadata": {
      "copyBaseLabel": "Light Chain"
    }
  },
  {
    "id": "e122b3e4-3684-46a8-8c5c-ca7b39a15a3b",
    "assetId": "custom-model",
    "position": [
      15.065,
      0,
      36.046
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
    "label": "Latern Path 3",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Latern Path",
      "modelUrl": "/models/custom/new/Latern_Path.glb",
      "copyBaseLabel": "Latern Path"
    }
  },
  {
    "id": "5e42783f-b458-41d1-a1fd-75d313bb3617",
    "assetId": "light-chain",
    "position": [
      15.025,
      1.5,
      33.539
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
    "label": "Light Chain 3",
    "metadata": {
      "copyBaseLabel": "Light Chain"
    }
  },
  {
    "id": "fe2e95af-99a5-4ffb-9525-2916830b98ae",
    "assetId": "light-chain",
    "position": [
      15.113,
      1.5,
      38.892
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
    "label": "Light Chain 4",
    "metadata": {
      "copyBaseLabel": "Light Chain"
    }
  },
  {
    "id": "06b4a7b7-ae57-4a47-b53d-c13531c58715",
    "assetId": "custom-model",
    "position": [
      15.07,
      0,
      41.733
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
    "label": "Latern Path 4",
    "metadata": {
      "buildCost": 0,
      "customAssetName": "Latern Path",
      "modelUrl": "/models/custom/new/Latern_Path.glb",
      "copyBaseLabel": "Latern Path"
    }
  },
  {
    "id": "town-hall-passport-signboard",
    "assetId": "signboard",
    "position": [
      4.98,
      0,
      -6.884
    ],
    "rotation": [
      0,
      -0.262,
      0
    ],
    "scale": [
      1.5,
      1.5,
      1.5
    ],
    "label": "Signboard",
    "metadata": {
      "buildCost": 0,
      "gameplayCollider": {
        "mode": "block",
        "width": 2,
        "height": 2,
        "depth": 0.5,
        "offset": [
          0,
          0,
          0
        ],
        "rampDirection": -1
      }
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
