# Shinchan Character Animation Design

## Goal

Play the rigged Shinchan model's embedded `idle`, `walk`, `run`, and `jump` clips in response to the game's existing player movement. Preserve the current movement controller, follow camera, character switching, touch controls, scene bounds, interactions, and quest behavior.

## Asset

Use `public/models/shinchan.glb`, verified at 6,102,556 bytes. The GLB contains one skin, 63 joints, and the four required animation clips. No external controller package or runtime asset download is needed.

## Architecture

`Player` remains the source of movement truth. It derives a small animation state from the movement result and input:

- `idle`: grounded and stationary
- `walk`: grounded, moving, and not sprinting
- `run`: grounded, moving, and sprinting
- `jump`: airborne

Pass that state only to `ShinchanModel`. The Cubone and cat rendering paths remain unchanged.

`ShinchanModel` loads the GLB and uses its embedded animation actions. When the requested state changes, it fades out the previous action and fades in the next action. The jump action plays while airborne; returning to the ground selects either idle, walk, or run from the current movement input.

## Rendering and Compatibility

Retain the existing outer player transform for world position and facing. Apply model-specific scale and forward rotation inside `ShinchanModel`, adjusting only if required by the replacement model's authored units and orientation. Preserve shadow behavior and avoid changes to `FollowCamera` or shared movement calculations.

Remove the whole-model Shinchan walking tilt only if it visibly conflicts with the skeletal animation. The small shared movement bob may remain for the other characters and must not alter their behavior.

## Failure Handling

If a named clip is unavailable, the model still renders and skips that action rather than breaking the scene. The existing fallback geometry remains available for GLB load failure.

## Testing and Verification

Add a pure animation-state selector with tests covering idle, walking, sprinting, and airborne precedence. Verify the test fails before implementation, then passes afterward. Run the complete test suite and production build. Finally, inspect the running app to confirm Shinchan transitions among all four actions while the other characters and camera remain unchanged.

## Attribution

Update the asset credits to identify the animated Shinchan source linked by the referenced controller example and retain the source model attribution.
