# Town Expansion and Custom Assets Design

## Goal

Expand Pastel Plaza with the supplied animal, civic, shopping-street, railway, road-building, floor, gate, and balloon assets while making every new landmark editable and making future GLB files discoverable without source-code edits.

## Chosen approach

The existing typed asset registry, authored town layout, persisted build objects, and admin transforms remain the system of record. Requested models become registered assets under `public/models/town-expansion/`. Curated landmarks are placed in new `shopping_street`, `rail_station`, and `sky_park` zones, while reusable floor and road pieces are exposed as free Build assets. This keeps user placement and admin placement on the same transform and persistence path.

Future user-supplied models go in `public/models/custom/`. A small Vite plugin scans that folder at dev-server start, whenever a GLB is added or removed, and during production builds. It writes a JSON manifest served with the public files. The game reads the manifest, presents valid GLB entries in both Build and Admin libraries, and stores the model URL and display name in each placed object's metadata. A deployed static build must be rebuilt after its files change because a browser cannot enumerate a server directory by itself.

## World composition

- The existing western house and nature reserve stay intact.
- The Town Hall replaces the exterior tent model on the established central axis. The stable object ID and portal remain so saved transforms, hotspot logic, stickers, and the existing interior scene keep working.
- Gate Bubbles sits on the southern arrival axis with open clearance around the player spawn.
- A north-south pedestrian street occupies the open eastern strip. Buildings alternate along both sides, face the street, and maintain a central walking lane. Three kiosks, two umbrellas, an ice cream cart, bunny balloon, lights, and stone pieces add rhythm without blocking storefronts.
- The railway district occupies the open northeast meadow beyond the street. Repeated railway segments lead through the station and toward the tunnel. The train, station floor, station, and barriers form one readable platform composition.
- Two hot-air balloons float high above separated outer areas so they remain visible landmarks without consuming ground space.
- Chicken joins the animal habitat and uses the existing bounded wander behavior. Pig switches from the legacy FBX to the supplied GLB and continues wandering.

## Rendering and motion

All supplied GLB assets are rendered through the existing grounded `LowPolyModel` path. Sand uses its supplied PNG on a textured horizontal plane. Hot-air balloons and the bunny balloon use small sine-based vertical and rotational motion while their editable group remains the stable transform root.

Clouds use a continuous wrapped drift across a span wider than the visible town, with staggered phases, distinct speeds, and subtle vertical oscillation. Wrapping occurs beyond the fog-framed view so no reset is visible.

## Editing and persistence

Every curated static landmark is part of `townEditableAssets`, so the Admin panel can select, drag, rotate, resize, raise, lower, and reset it. Reusable roads, floors, expansion props, and custom-folder models can be placed for free by Admin. User Build mode exposes the requested floors and all unique stone/path assets for free; it also exposes custom-folder models for free. User/admin placed objects retain the existing local-storage persistence, selection, duplication, rotation, scaling, height, bag, and export behavior.

## Error handling

Manifest loading failures show a non-blocking library message and do not affect registered assets. The manifest generator ignores non-GLB files and normalizes URLs. A custom object with missing metadata renders a small fallback instead of crashing. Individual GLB loading continues to use the current Suspense and fallback behavior.

## Verification

Node contract tests will prove catalog coverage, zero-cost build assets, zone placement, non-overlap constraints, editable coverage, animal coverage, custom-manifest normalization, and smooth cloud wrapping. TypeScript and Vite production builds will verify integration. Browser testing will verify world rendering, Admin selection/transform controls, free placement, the custom-model section, and the absence of visible cloud resets or console failures.

