import { AnimationClip, Euler, LoopOnce, LoopRepeat, MathUtils, Quaternion } from "three";
import type { CharacterAnimationState } from "../characterAnimation";

const WALK_PITCH_CORRECTIONS: Record<string, number> = {
  "mixamorigNeck.quaternion": 6,
  "mixamorigHead.quaternion": 10,
};

const correctionQuaternion = new Quaternion();
const correctionEuler = new Euler();

export function correctShinchanAnimationClips(clips: AnimationClip[]) {
  return clips.map((clip) => {
    if (clip.name !== "walk") return clip;

    const correctedClip = clip.clone();
    for (const track of correctedClip.tracks) {
      const pitchCorrection = WALK_PITCH_CORRECTIONS[track.name];
      if (pitchCorrection === undefined) continue;

      for (let offset = 0; offset < track.values.length; offset += 4) {
        correctionQuaternion.fromArray(track.values as unknown as number[], offset);
        correctionEuler.setFromQuaternion(correctionQuaternion, "XYZ");
        correctionEuler.x += MathUtils.degToRad(pitchCorrection);
        correctionQuaternion.setFromEuler(correctionEuler);
        track.values[offset] = correctionQuaternion.x;
        track.values[offset + 1] = correctionQuaternion.y;
        track.values[offset + 2] = correctionQuaternion.z;
        track.values[offset + 3] = correctionQuaternion.w;
      }
    }
    return correctedClip;
  });
}

export function getShinchanPlaybackConfig(animationState: CharacterAnimationState) {
  return animationState === "jump"
    ? { loop: LoopOnce, repetitions: 1, clampWhenFinished: true }
    : { loop: LoopRepeat, repetitions: Infinity, clampWhenFinished: false };
}
