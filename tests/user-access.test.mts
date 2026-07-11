import assert from "node:assert/strict";
import test from "node:test";
import { canManageEvents, isUserRole } from "../lib/user-roles.ts";
import { validateUserInvitation } from "../lib/user-invitation-rules.ts";

test("allows only admins to manage event lifecycle", () => {
  assert.equal(canManageEvents("admin"), true);
  assert.equal(canManageEvents("user"), false);
  assert.equal(canManageEvents("owner"), false);
  assert.equal(isUserRole("admin"), true);
  assert.equal(isUserRole("user"), true);
  assert.equal(isUserRole("owner"), false);
});

test("validates and normalizes invited accounts", () => {
  assert.deepEqual(
    validateUserInvitation({
      name: "  New Forecaster  ",
      handle: "  New-Forecaster  ",
      password: "a-secure-password"
    }),
    {
      ok: true,
      value: {
        name: "New Forecaster",
        handle: "new-forecaster",
        password: "a-secure-password"
      }
    }
  );

  assert.deepEqual(
    validateUserInvitation({ name: "", handle: "valid-user", password: "a-secure-password" }),
    { ok: false }
  );
  assert.deepEqual(
    validateUserInvitation({ name: "Valid", handle: "bad_handle", password: "a-secure-password" }),
    { ok: false }
  );
  assert.deepEqual(
    validateUserInvitation({ name: "Valid", handle: "valid-user", password: "short" }),
    { ok: false }
  );
});
