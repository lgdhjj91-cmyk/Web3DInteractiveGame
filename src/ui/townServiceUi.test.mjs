import assert from "node:assert/strict";
import { townServicesById } from "../data/townServices.ts";
import { createDefaultTownProgressState, completeServiceForState } from "../game/townProgressStore.ts";
import {
  answerTownServiceChallenge,
  createTownServiceFlowState,
  getTownPassportSummary,
  selectTownServiceReply,
  startTownServiceChallenge,
} from "./townServiceFlow.ts";

const service = townServicesById.coffee;
const challenge = service.challenges[0];
const initial = createTownServiceFlowState();
assert.deepEqual(initial, { stage: "greeting", replyId: null, feedback: "" }, "service conversation starts with a greeting");

assert.deepEqual(selectTownServiceReply(initial, service, "missing"), initial, "unknown conversation choices are ignored");
const briefing = selectTownServiceReply(initial, service, service.replies[0].id);
assert.equal(briefing.stage, "briefing", "a real player reply advances to the task briefing");
assert.equal(briefing.feedback, service.replies[0].response, "the worker responds to the chosen reply");

const challengeState = startTownServiceChallenge(briefing);
assert.equal(challengeState.stage, "challenge", "starting the task exposes the daily challenge");
const wrongChoiceId = challenge.choices.find((choice) => choice.id !== challenge.correctChoiceId).id;
const retry = answerTownServiceChallenge(challengeState, challenge, wrongChoiceId);
assert.deepEqual(
  retry,
  { stage: "retry", replyId: briefing.replyId, feedback: challenge.retryMessage },
  "a wrong answer gives a gentle retry state without losing the conversation",
);
assert.equal(startTownServiceChallenge(retry).stage, "challenge", "retry returns to the same challenge");

const complete = answerTownServiceChallenge(challengeState, challenge, challenge.correctChoiceId);
assert.deepEqual(
  complete,
  { stage: "complete", replyId: briefing.replyId, feedback: challenge.successMessage },
  "the correct answer produces the completion state and success message",
);
assert.deepEqual(answerTownServiceChallenge(complete, challenge, challenge.correctChoiceId), complete, "a completed flow cannot submit twice");

let progress = createDefaultTownProgressState();
assert.deepEqual(getTownPassportSummary(progress), { totalStamps: 0, completedServiceCount: 0, totalServiceCount: 11, claimedErrandCount: 0, totalErrandCount: 5 });
progress = completeServiceForState(progress, "coffee", "2026-08-01").state;
assert.deepEqual(
  getTownPassportSummary(progress),
  { totalStamps: 1, completedServiceCount: 1, totalServiceCount: 11, claimedErrandCount: 0, totalErrandCount: 5 },
  "passport summary reflects durable service progress",
);
