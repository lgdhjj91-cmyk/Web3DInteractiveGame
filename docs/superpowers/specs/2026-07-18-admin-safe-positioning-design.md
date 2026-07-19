# Admin Safe Positioning Design

## Goal

Prevent accidental Admin layout movement while making precise positioning faster.

## Selection and Movement Lock

Admin drag mode permits asset selection, but movement remains locked by default. The Admin panel exposes `Unlock movement` and `Lock movement`. Once unlocked, movement stays unlocked across selection changes, panel close/reopen, and Drag-mode toggles until the administrator manually presses `Lock movement`. Build mode retains its existing direct-drag behavior.

A locked asset remains selectable in the world and panel. When movement is manually unlocked, the asset pressed in the world becomes the active selection and can begin moving in that same gesture.

## Isolated Dragging

While Admin drag mode is active, dragging the surrounding canvas continues to orbit the follow camera for 360-degree position inspection. A short-lived `isObjectDragging` state suppresses camera orbit only during an actual unlocked object drag, so the object moves without shifting the viewpoint. Player movement remains disabled throughout Admin drag mode.

## Keyboard Positioning

When Admin drag mode is active and the selected asset is movement-unlocked, keyboard nudges update world coordinates:

- `A`/`D` or Left/Right: X axis
- `W`/`S` or Up/Down: Z axis
- `Q`/`E` or Page Down/Page Up: Y axis
- Default step: `0.1`
- `Shift`: `1.0`
- `Alt`: `0.01`

Keyboard shortcuts do not run while focus is inside an input, select, textarea, or editable control. They support both authored town/room assets and placed objects.

## Testing

Pure tests cover key-to-axis mapping and step modifiers. Contract tests cover persistent manual locking, active-object drag guards, camera/player behavior, and UI controls. Browser QA verifies the unlocked state survives selection and Drag-mode changes, manual locking remains available, and the camera orbits while Admin Drag remains active.
