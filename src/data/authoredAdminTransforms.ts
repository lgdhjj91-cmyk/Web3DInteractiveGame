import type { GameplayColliderConfig } from "../game/gameplaySurfaces.ts";
import type { Vec3 } from "../types";

export type AuthoredAdminTransform = {
  position: Vec3;
  rotationY: number;
  scaleMultiplier: number;
  gameplayCollider?: GameplayColliderConfig | { mode: "none" };
};
export const AUTHORED_ADMIN_TRANSFORMS: Readonly<Record<string, AuthoredAdminTransform>> = {
  "entrance-arch-left": {
    "position": [
      -5.533,
      0,
      4.682
    ],
    "rotationY": 0.15,
    "scaleMultiplier": 3
  },
  "entrance-arch-right": {
    "position": [
      1.585,
      0,
      5.439
    ],
    "rotationY": -0.15,
    "scaleMultiplier": 3
  },
  "entrance-bench-left": {
    "position": [
      -5.878,
      0,
      3.303
    ],
    "rotationY": 1.7462717297904065,
    "scaleMultiplier": 1.5
  },
  "entrance-bench-right": {
    "position": [
      -6.647,
      0,
      2.59
    ],
    "rotationY": 3.14253513138587,
    "scaleMultiplier": 1.5
  },
  "contact-sign": {
    "position": [
      -6.562,
      0,
      11.327
    ],
    "rotationY": 0.02453932928304027,
    "scaleMultiplier": 1
  },
  "entrance-bubble-gate": {
    "position": [
      -1.593,
      0,
      12.298
    ],
    "rotationY": 3.141592653589793,
    "scaleMultiplier": 1
  },
  "plaza-fountain": {
    "position": [
      -1.476,
      0,
      1.344
    ],
    "rotationY": -0.2,
    "scaleMultiplier": 2,
    "gameplayCollider": {
      "mode": "block",
      "width": 4,
      "depth": 4,
      "height": 0.8,
      "offset": [
        0,
        0,
        0
      ],
      "rampDirection": -1
    }
  },
  "plaza-bench-west": {
    "position": [
      -5.109,
      0,
      -0.827
    ],
    "rotationY": 1.247194830182628,
    "scaleMultiplier": 1.5
  },
  "plaza-bench-east": {
    "position": [
      2.926,
      0,
      1.285
    ],
    "rotationY": -1.7453292519943295,
    "scaleMultiplier": 1.5
  },
  "plaza-lantern-west": {
    "position": [
      -4.954,
      0,
      -2.88
    ],
    "rotationY": -0.45,
    "scaleMultiplier": 3
  },
  "plaza-lantern-east": {
    "position": [
      3.384,
      0,
      -0.588
    ],
    "rotationY": 0.45,
    "scaleMultiplier": 3
  },
  "main-welcome-tent": {
    "position": [
      1.686,
      0,
      -10.218
    ],
    "rotationY": 6.021385919380437,
    "scaleMultiplier": 1.5
  },
  "tent-banner-left": {
    "position": [
      -9.169,
      0,
      -1.496
    ],
    "rotationY": 0.3,
    "scaleMultiplier": 3
  },
  "tent-banner-right": {
    "position": [
      2.9,
      0,
      -8.25
    ],
    "rotationY": -0.3,
    "scaleMultiplier": 1
  },
  "market-collab-shop": {
    "position": [
      10.306,
      0,
      -2.315
    ],
    "rotationY": 2.924526054519258,
    "scaleMultiplier": 1,
    "gameplayCollider": {
      "mode": "block",
      "width": 1,
      "depth": 1.4,
      "height": 1.8,
      "offset": [
        0,
        0,
        0
      ],
      "rampDirection": -1
    }
  },
  "market-stalls-large": {
    "position": [
      7.612,
      0,
      1.15
    ],
    "rotationY": 2.65,
    "scaleMultiplier": 1.3,
    "gameplayCollider": {
      "mode": "block",
      "width": 1,
      "depth": 1,
      "height": 0.8,
      "offset": [
        -1,
        0,
        0
      ],
      "rampDirection": -1
    }
  },
  "market-stall-red": {
    "position": [
      7.587,
      0,
      2.955
    ],
    "rotationY": 2.45,
    "scaleMultiplier": 1.3,
    "gameplayCollider": {
      "mode": "block",
      "width": 1.5,
      "depth": 1.5,
      "height": 1.8,
      "offset": [
        0,
        0,
        0
      ],
      "rampDirection": -1
    }
  },
  "market-stall-green": {
    "position": [
      7.747,
      0,
      -1.249
    ],
    "rotationY": 2.72,
    "scaleMultiplier": 1,
    "gameplayCollider": {
      "mode": "block",
      "width": 1.5,
      "depth": 1.1,
      "height": 1.3,
      "offset": [
        0,
        0,
        0
      ],
      "rampDirection": -1
    }
  },
  "market-stall-basic": {
    "position": [
      10.125,
      0,
      5.102
    ],
    "rotationY": -0.19380136014145033,
    "scaleMultiplier": 1.3,
    "gameplayCollider": {
      "mode": "block",
      "width": 1,
      "depth": 1.5,
      "height": 0.7,
      "offset": [
        0,
        0,
        0
      ],
      "rampDirection": -1
    }
  },
  "market-print-table": {
    "position": [
      10.505,
      0,
      3.928
    ],
    "rotationY": 1.2897285040537299,
    "scaleMultiplier": 1,
    "gameplayCollider": {
      "mode": "platform",
      "width": 0.5,
      "depth": 1,
      "height": 0.2,
      "offset": [
        0,
        0,
        0
      ],
      "rampDirection": -1
    }
  },
  "market-cart": {
    "position": [
      -30.871,
      0,
      -6.292
    ],
    "rotationY": -0.35,
    "scaleMultiplier": 2
  },
  "market-crate-rock-a": {
    "position": [
      10.811,
      0,
      8.664
    ],
    "rotationY": 0.15,
    "scaleMultiplier": 1
  },
  "market-lantern": {
    "position": [
      10.488,
      0,
      6.889
    ],
    "rotationY": -0.25,
    "scaleMultiplier": 3
  },
  "camp-collection": {
    "position": [
      -38.505,
      -0.83,
      7.137
    ],
    "rotationY": -4.275917041045948,
    "scaleMultiplier": 1
  },
  "camp-fire": {
    "position": [
      -35.466,
      0,
      8.675
    ],
    "rotationY": -0.35,
    "scaleMultiplier": 1
  },
  "camp-nature-island": {
    "position": [
      -39.7,
      -7.815,
      49
    ],
    "rotationY": 3.350002419570436,
    "scaleMultiplier": 1
  },
  "camp-barn": {
    "position": [
      -35.9,
      0.1,
      35.5
    ],
    "rotationY": 8.359236999134321,
    "scaleMultiplier": 1.1
  },
  "camp-rock-small": {
    "position": [
      -19.25,
      0,
      6.1
    ],
    "rotationY": 0.2,
    "scaleMultiplier": 1
  },
  "camp-rock-wide": {
    "position": [
      -30.865,
      0,
      11.34
    ],
    "rotationY": -0.35,
    "scaleMultiplier": 1
  },
  "village-house": {
    "position": [
      -26.125,
      0,
      -11.777
    ],
    "rotationY": 1.365405980420204,
    "scaleMultiplier": 1.5
  },
  "village-windmill": {
    "position": [
      -40.814,
      0,
      -57.423
    ],
    "rotationY": 4.5161267059979275,
    "scaleMultiplier": 3
  },
  "village-watermill": {
    "position": [
      -49.158,
      0.11,
      -20.58
    ],
    "rotationY": 3.3087951959308497,
    "scaleMultiplier": 2
  },
  "village-fence-a": {
    "position": [
      -26.886,
      0,
      -15.834
    ],
    "rotationY": -1.9271227468820589,
    "scaleMultiplier": 1
  },
  "village-fence-b": {
    "position": [
      -29.009,
      0,
      -6.249
    ],
    "rotationY": 1.4762692945068838,
    "scaleMultiplier": 1
  },
  "village-fence-gate": {
    "position": [
      -2.209,
      0,
      -10.091
    ],
    "rotationY": 1.912601607505466,
    "scaleMultiplier": 3
  },
  "village-fence-curved": {
    "position": [
      -5.505,
      0,
      -9.023
    ],
    "rotationY": 1.8807318953640495,
    "scaleMultiplier": 3,
    "gameplayCollider": {
      "mode": "block",
      "width": 3,
      "depth": 0.1,
      "height": 1,
      "offset": [
        0,
        0,
        -1
      ],
      "rampDirection": -1
    }
  },
  "village-hedge": {
    "position": [
      -7.076,
      0,
      -1.476
    ],
    "rotationY": -0.23633503401255215,
    "scaleMultiplier": 3
  },
  "gallery-board": {
    "position": [
      2.771,
      0,
      5.238
    ],
    "rotationY": 3.141592653589793,
    "scaleMultiplier": 1
  },
  "gallery-game-board": {
    "position": [
      4.2,
      0,
      5.178
    ],
    "rotationY": -3.248127551131527,
    "scaleMultiplier": 1.3
  },
  "gallery-bench": {
    "position": [
      3.839,
      0,
      -0.245
    ],
    "rotationY": 0.45992916448554566,
    "scaleMultiplier": 1
  },
  "street-crossing": {
    "position": [
      31.099,
      -2,
      -2.48
    ],
    "rotationY": 0,
    "scaleMultiplier": 1
  },
  "street-coffee-shop": {
    "position": [
      25.504,
      0,
      8.778
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-gardening-shop": {
    "position": [
      37.409,
      0,
      10.203
    ],
    "rotationY": -1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-misc-shop": {
    "position": [
      25.717,
      0,
      18.392
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-music-guitar-1": {
    "position": [
      27.383,
      0,
      16.349
    ],
    "rotationY": 0,
    "scaleMultiplier": 1
  },
  "street-music-guitar-2": {
    "position": [
      27.387,
      0,
      20.353
    ],
    "rotationY": 0,
    "scaleMultiplier": 1
  },
  "street-music-piano": {
    "position": [
      24.432,
      0,
      14.785
    ],
    "rotationY": 0,
    "scaleMultiplier": 1
  },
  "street-kiosk-a": {
    "position": [
      37.227,
      0,
      18.643
    ],
    "rotationY": -1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-hospital": {
    "position": [
      25.14,
      0,
      30.646
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-hotel": {
    "position": [
      37.569,
      0,
      28.288
    ],
    "rotationY": -1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-kiosk-b": {
    "position": [
      25.435,
      0,
      38.184
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-kiosk-c": {
    "position": [
      37.45,
      0,
      37.626
    ],
    "rotationY": -1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-ice-cream-cart": {
    "position": [
      34.743,
      0,
      23.531
    ],
    "rotationY": 0.25,
    "scaleMultiplier": 0.8
  },
  "street-umbrella-purple": {
    "position": [
      23.883,
      0,
      14.304
    ],
    "rotationY": 0.2,
    "scaleMultiplier": 2.25
  },
  "street-umbrella-yellow": {
    "position": [
      26.265,
      0,
      23.364
    ],
    "rotationY": -0.25,
    "scaleMultiplier": 1.5
  },
  "street-bunny-balloon": {
    "position": [
      20.774,
      0,
      18.209
    ],
    "rotationY": 0.15,
    "scaleMultiplier": 1
  },
  "street-light-chain-a": {
    "position": [
      31.064,
      1.1,
      11.007
    ],
    "rotationY": 0,
    "scaleMultiplier": 1.2
  },
  "street-light-chain-b": {
    "position": [
      33.25,
      2.4,
      27.7
    ],
    "rotationY": 0.6108652381980153,
    "scaleMultiplier": 0.8
  },
  "street-light-chain-c": {
    "position": [
      28.635,
      2.6,
      30.657
    ],
    "rotationY": 0.5235987755982988,
    "scaleMultiplier": 0.7
  },
  "street-stone-0": {
    "position": [
      13.247,
      0,
      61.126
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-stone-1": {
    "position": [
      17.146,
      0,
      58.529
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-stone-2": {
    "position": [
      10.474,
      0,
      64.23
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-stone-3": {
    "position": [
      11.602,
      0,
      60.232
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-stone-4": {
    "position": [
      14.211,
      0,
      63.259
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-stone-5": {
    "position": [
      18.269,
      0,
      60.161
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "street-stone-6": {
    "position": [
      20.045,
      0,
      59.974
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "rail-tunnel": {
    "position": [
      61.336,
      0,
      53.778
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "rail-train": {
    "position": [
      41.813,
      0.6,
      53.7
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "rail-station-floor": {
    "position": [
      44.92,
      0,
      47.304
    ],
    "rotationY": 0,
    "scaleMultiplier": 1
  },
  "rail-station": {
    "position": [
      38.068,
      0,
      47.444
    ],
    "rotationY": 0,
    "scaleMultiplier": 1
  },
  "rail-barrier-west": {
    "position": [
      34.766,
      0,
      59.642
    ],
    "rotationY": 0,
    "scaleMultiplier": 1
  },
  "rail-barrier-east": {
    "position": [
      27.927,
      0,
      48.614
    ],
    "rotationY": 3.141592653589793,
    "scaleMultiplier": 1
  },
  "rail-track-0": {
    "position": [
      54.82,
      -1.7,
      53.666
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "rail-track-1": {
    "position": [
      48.757,
      -1.7,
      53.665
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "rail-track-2": {
    "position": [
      42.9,
      -1.7,
      53.666
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "rail-track-3": {
    "position": [
      36.968,
      -1.7,
      53.667
    ],
    "rotationY": 1.5707963267948966,
    "scaleMultiplier": 1
  },
  "sky-balloon-blue": {
    "position": [
      -12,
      14,
      22
    ],
    "rotationY": 0.25,
    "scaleMultiplier": 1
  },
  "sky-balloon-red": {
    "position": [
      8,
      16,
      36
    ],
    "rotationY": -0.3,
    "scaleMultiplier": 1
  },
  "town-tree-0": {
    "position": [
      -29.136,
      0,
      12.786
    ],
    "rotationY": 0.2,
    "scaleMultiplier": 1
  },
  "town-tree-1": {
    "position": [
      -29.195,
      0,
      10.105
    ],
    "rotationY": -0.35,
    "scaleMultiplier": 1.5
  },
  "town-tree-2": {
    "position": [
      -19.776,
      0,
      22.869
    ],
    "rotationY": 0.4,
    "scaleMultiplier": 2
  },
  "town-tree-3": {
    "position": [
      -22.984,
      0,
      24.97
    ],
    "rotationY": -0.22,
    "scaleMultiplier": 1.5
  },
  "town-tree-4": {
    "position": [
      -27.936,
      0,
      11.623
    ],
    "rotationY": 0.1,
    "scaleMultiplier": 2
  },
  "town-tree-5": {
    "position": [
      -10.012,
      0,
      -6.747
    ],
    "rotationY": -0.18,
    "scaleMultiplier": 2
  },
  "town-tree-6": {
    "position": [
      4.604,
      0,
      7.086
    ],
    "rotationY": 0.28,
    "scaleMultiplier": 2
  },
  "town-tree-7": {
    "position": [
      -4.185,
      0,
      -10.613
    ],
    "rotationY": -0.1,
    "scaleMultiplier": 2
  },
  "town-tree-8": {
    "position": [
      12.8,
      0,
      -5.6
    ],
    "rotationY": 0.24,
    "scaleMultiplier": 1
  },
  "town-tree-9": {
    "position": [
      8.815,
      0,
      9.021
    ],
    "rotationY": -0.3,
    "scaleMultiplier": 1.5
  },
  "town-tree-10": {
    "position": [
      7.967,
      0,
      9.422
    ],
    "rotationY": 0.18,
    "scaleMultiplier": 2
  },
  "town-tree-11": {
    "position": [
      -6.505,
      0,
      3.187
    ],
    "rotationY": -0.25,
    "scaleMultiplier": 3
  },
  "grass-tuft-0": {
    "position": [
      -3.8,
      0,
      2.6
    ],
    "rotationY": 0,
    "scaleMultiplier": 1
  },
  "grass-tuft-1": {
    "position": [
      -2.2,
      0,
      3.6
    ],
    "rotationY": 0.7,
    "scaleMultiplier": 1
  },
  "grass-tuft-2": {
    "position": [
      2.5,
      0,
      2.75
    ],
    "rotationY": 1.4,
    "scaleMultiplier": 1
  },
  "grass-tuft-3": {
    "position": [
      4.1,
      0,
      3.55
    ],
    "rotationY": 2.0999999999999996,
    "scaleMultiplier": 1
  },
  "grass-tuft-4": {
    "position": [
      6.25,
      0,
      -5.7
    ],
    "rotationY": 2.8,
    "scaleMultiplier": 1
  },
  "grass-tuft-5": {
    "position": [
      11.4,
      0,
      -2.2
    ],
    "rotationY": 3.5,
    "scaleMultiplier": 1
  },
  "grass-tuft-6": {
    "position": [
      -20.6,
      0,
      7.25
    ],
    "rotationY": 4.199999999999999,
    "scaleMultiplier": 1
  },
  "grass-tuft-7": {
    "position": [
      -32.7,
      0,
      15.4
    ],
    "rotationY": 4.8999999999999995,
    "scaleMultiplier": 1
  },
  "grass-tuft-8": {
    "position": [
      -36.4,
      0,
      20.35
    ],
    "rotationY": 5.6,
    "scaleMultiplier": 1
  },
  "grass-tuft-9": {
    "position": [
      -5.6,
      0,
      -6.75
    ],
    "rotationY": 6.3,
    "scaleMultiplier": 1
  },
  "grass-tuft-10": {
    "position": [
      -10.8,
      0,
      -5.05
    ],
    "rotationY": 7,
    "scaleMultiplier": 1
  },
  "grass-tuft-11": {
    "position": [
      2.1,
      0,
      -8.2
    ],
    "rotationY": 7.699999999999999,
    "scaleMultiplier": 1
  },
  "grass-tuft-12": {
    "position": [
      -2.5,
      0,
      -8.4
    ],
    "rotationY": 8.399999999999999,
    "scaleMultiplier": 1
  },
  "grass-tuft-13": {
    "position": [
      3.3,
      0,
      6.95
    ],
    "rotationY": 9.1,
    "scaleMultiplier": 1
  },
  "room-whiteboard": {
    "position": [
      -3.42,
      2.72,
      -0.14
    ],
    "rotationY": 7.853981633974483,
    "scaleMultiplier": 1.2
  },
  "room-wall-frame-left": {
    "position": [
      -2.95,
      2.98,
      -2.3
    ],
    "rotationY": 0,
    "scaleMultiplier": 1.7
  },
  "room-wall-frame-right": {
    "position": [
      -1.88,
      2.98,
      -2.3
    ],
    "rotationY": 0,
    "scaleMultiplier": 1.7
  },
  "room-photo-frame": {
    "position": [
      2.75,
      2.55,
      -2.38
    ],
    "rotationY": 0,
    "scaleMultiplier": 1
  }
};
