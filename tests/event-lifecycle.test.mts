import assert from "node:assert/strict";
import test from "node:test";
import {
  canSelectEventStatus,
  getEventTransitionError,
  getPublicEventStatus,
  isEventDefinitionLocked,
  isTerminalEventStatus
} from "../lib/event-lifecycle.ts";

test("allows only draft or active status when creating an event", () => {
  assert.equal(getEventTransitionError(null, "draft"), null);
  assert.equal(getEventTransitionError(null, "active"), null);
  assert.notEqual(getEventTransitionError(null, "closed"), null);
  assert.notEqual(getEventTransitionError(null, "resolved"), null);
  assert.notEqual(getEventTransitionError(null, "invalid"), null);
});

test("enforces the event lifecycle order", () => {
  assert.equal(canSelectEventStatus("draft", "active"), true);
  assert.equal(canSelectEventStatus("active", "closed"), true);
  assert.equal(canSelectEventStatus("closed", "resolved"), true);
  assert.equal(canSelectEventStatus("active", "resolved"), false);
  assert.equal(canSelectEventStatus("closed", "active"), false);
});

test("locks terminal event statuses", () => {
  assert.equal(canSelectEventStatus("resolved", "resolved"), false);
  assert.equal(canSelectEventStatus("resolved", "active"), false);
  assert.equal(canSelectEventStatus("invalid", "invalid"), false);
  assert.equal(isTerminalEventStatus("resolved"), true);
  assert.equal(isTerminalEventStatus("invalid"), true);
});

test("locks event definitions after close", () => {
  assert.equal(isEventDefinitionLocked("draft"), false);
  assert.equal(isEventDefinitionLocked("active"), false);
  assert.equal(isEventDefinitionLocked("closed"), true);
  assert.equal(isEventDefinitionLocked("resolved"), true);
});

test("treats active events past their close time as closed on public pages", () => {
  const now = new Date("2026-07-11T12:00:00.000Z");

  assert.equal(getPublicEventStatus("active", new Date("2026-07-11T11:59:59.000Z"), now), "closed");
  assert.equal(getPublicEventStatus("active", new Date("2026-07-11T12:00:01.000Z"), now), "active");
  assert.equal(getPublicEventStatus("resolved", new Date("2026-07-01T12:00:00.000Z"), now), "resolved");
});
