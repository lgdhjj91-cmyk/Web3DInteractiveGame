# Shinchan Default, Greeting, Controls Hint, and Sit Design

## Goal

Make Shinchan the main/default player character and add lightweight personality and control guidance without increasing model download size. On each fresh page load, Shinchan greets the player with a short procedural wave and an auto-dismissing “Hi!” speech bubble. Players can toggle a procedural sitting pose with `X` or a mobile Sit control.

## Constraints

- Add no animation or model assets and no runtime downloads.
- Preserve the embedded `idle`, `walk`, `run`, and `jump` clips.
- Preserve current movement, camera, scene bounds, touch movement, interactions, quests, Cubone, and Cat behavior.
- Keep procedural work limited to Shinchan’s existing rig.
- Avoid continuous React updates in the render loop.

## Default Character

Initialize `activeCharacterId` as `shinchan`. The store is session-only, so a full page refresh starts with Shinchan while normal in-session character switching remains available. Cycling from Shinchan continues through the existing character order.

## Greeting

On the initial Shinchan mount after a page load, enter a greeting state for approximately 2.5 seconds:

- Play the existing idle clip as the base animation.
- Apply a lightweight procedural right-arm wave using the rig’s shoulder, arm, forearm, and hand bones.
- Render a world-anchored HTML speech bubble above Shinchan containing `Hi!`.
- Fade and remove the bubble automatically at the end of the greeting.

Movement, sprinting, jumping, sitting, scene changes, character switching, build mode, or opening a modal cancels the greeting immediately. Switching away and back does not replay the greeting; a page refresh does.

## Sitting

Pressing `X` toggles Shinchan’s sitting state. Mobile users receive a Sit button alongside the existing touch controls.

While sitting:

- Horizontal movement is blocked.
- Jump is blocked.
- The idle clip remains the base pose while procedural hip and leg rotations form a seated pose and lower the visible rig toward the ground.
- Pressing `X` or Sit again stands Shinchan up.

Any movement-direction input, sprint input, jump request, scene change, character switch, build mode, or modal activation exits sitting before normal behavior resumes. Sitting is Shinchan-only; pressing the control while Cubone or Cat is active has no effect.

## Animation Architecture

Keep world movement and facing in `Player`. Add a small pure character-action state layer for greeting and sitting, with explicit transition helpers that can be tested without rendering.

Pass `isGreeting` and `isSitting` only to `ShinchanModel`. The model continues using the embedded animation mixer for its four base clips. A focused procedural-pose helper resolves required bone names once and applies wave/sit offsets without allocating objects each frame. When the state ends or the component unmounts, restore the affected bones to their base animated transforms so normal clips resume cleanly.

## Controls Guidance

Add a compact desktop hint near the character switcher:

`WASD Move · Shift Run · Space Jump · X Sit`

Hide or simplify the keyboard hint at mobile widths, where the touch controls expose Jump and Sit directly. The hint must not cover the character, quest HUD, or interaction prompt.

## Failure Handling

If expected Shinchan bones are unavailable, skip the procedural limb offsets while retaining the idle base clip, speech bubble, sitting state rules, and all normal movement. Missing bones must not crash rendering. Existing GLB load fallback behavior remains unchanged.

## Testing and Verification

- Test Shinchan is the initial character.
- Test greeting duration and cancellation transitions.
- Test sitting toggle, Shinchan-only eligibility, movement/jump exit behavior, and scene/character cancellation.
- Test procedural bone lookup safely tolerates missing bones and does not allocate during steady-state updates.
- Run the complete assertion suite and production build.
- Render-test desktop and mobile: default Shinchan, wave and bubble auto-dismissal, keyboard hint, `X` sit toggle, mobile Sit control, sitting exit rules, all four movement directions/facing, run, jump/landing, camera follow, and Cubone/Cat regression.
