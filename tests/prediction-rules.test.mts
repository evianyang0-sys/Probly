import assert from "node:assert/strict";
import test from "node:test";
import {
  canAcceptPrediction,
  getChinaDayBounds,
  getRemainingConfidencePoints,
  maxPredictionReasonLength,
  validatePredictionInput
} from "../lib/prediction-rules.ts";

test("validates and normalizes a prediction submission", () => {
  assert.deepEqual(
    validatePredictionInput({
      eventId: "  future-event  ",
      choice: "yes",
      confidence: 75,
      reason: "  有明确公开信号  "
    }),
    {
      ok: true,
      value: {
        eventId: "future-event",
        choice: "yes",
        confidence: 75,
        reason: "有明确公开信号"
      }
    }
  );
});

test("rejects malformed prediction submissions", () => {
  const validInput = { eventId: "future-event", choice: "yes", confidence: 75, reason: "" };

  assert.deepEqual(validatePredictionInput({ ...validInput, eventId: "" }), { ok: false });
  assert.deepEqual(validatePredictionInput({ ...validInput, choice: "maybe" }), { ok: false });
  assert.deepEqual(validatePredictionInput({ ...validInput, confidence: 0 }), { ok: false });
  assert.deepEqual(validatePredictionInput({ ...validInput, confidence: 101 }), { ok: false });
  assert.deepEqual(validatePredictionInput({ ...validInput, confidence: 1.5 }), { ok: false });
  assert.deepEqual(validatePredictionInput({ ...validInput, reason: "a".repeat(maxPredictionReasonLength + 1) }), { ok: false });
});

test("uses the China calendar day for confidence point records", () => {
  const beforeMidnight = getChinaDayBounds(new Date("2026-07-10T15:59:59.000Z"));
  const afterMidnight = getChinaDayBounds(new Date("2026-07-10T16:00:00.000Z"));

  assert.equal(beforeMidnight.start.toISOString(), "2026-07-09T16:00:00.000Z");
  assert.equal(beforeMidnight.end.toISOString(), "2026-07-10T16:00:00.000Z");
  assert.equal(afterMidnight.start.toISOString(), "2026-07-10T16:00:00.000Z");
  assert.equal(afterMidnight.end.toISOString(), "2026-07-11T16:00:00.000Z");
});

test("rejects submissions at or after the event close time", () => {
  const closesAt = new Date("2026-07-11T12:00:00.000Z");

  assert.equal(canAcceptPrediction("active", closesAt, new Date("2026-07-11T11:59:59.999Z")), true);
  assert.equal(canAcceptPrediction("active", closesAt, closesAt), false);
  assert.equal(canAcceptPrediction("closed", closesAt, new Date("2026-07-11T11:00:00.000Z")), false);
});

test("calculates remaining daily confidence points from negative usage", () => {
  assert.equal(getRemainingConfidencePoints(100, 0), 100);
  assert.equal(getRemainingConfidencePoints(100, -82), 18);
  assert.equal(getRemainingConfidencePoints(100, -35), 65);
  assert.equal(getRemainingConfidencePoints(100, -120), 0);
});
