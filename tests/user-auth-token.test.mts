import assert from "node:assert/strict";
import test from "node:test";
import {
  createUserSessionToken,
  getSafeReturnPath,
  hashUserPassword,
  hashUserSessionToken,
  isPasswordLengthValid,
  isRegistrationInviteCodeConfigured,
  isUserHandleValid,
  normalizeUserHandle,
  shouldUseSecureUserSessionCookie,
  verifyRegistrationInviteCode,
  verifyUserPassword
} from "../lib/user-auth-token.ts";

const password = "a-personal-password";

test("hashes passwords with unique salts and verifies them", async () => {
  const firstHash = await hashUserPassword(password);
  const secondHash = await hashUserPassword(password);

  assert.notEqual(firstHash, secondHash);
  assert.equal(await verifyUserPassword(password, firstHash), true);
  assert.equal(await verifyUserPassword("a-different-password", firstHash), false);
  assert.equal(await verifyUserPassword(password, "malformed"), false);
});

test("enforces password length boundaries", () => {
  assert.equal(isPasswordLengthValid("short"), false);
  assert.equal(isPasswordLengthValid("a".repeat(12)), true);
  assert.equal(isPasswordLengthValid("a".repeat(128)), true);
  assert.equal(isPasswordLengthValid("a".repeat(129)), false);
});

test("creates opaque session tokens and stores only stable hashes", () => {
  const firstToken = createUserSessionToken();
  const secondToken = createUserSessionToken();

  assert.notEqual(firstToken, secondToken);
  assert.notEqual(hashUserSessionToken(firstToken), firstToken);
  assert.equal(hashUserSessionToken(firstToken), hashUserSessionToken(firstToken));
});

test("keeps production session cookies secure unless HTTP is explicitly enabled", () => {
  assert.equal(shouldUseSecureUserSessionCookie("production", undefined), true);
  assert.equal(shouldUseSecureUserSessionCookie("production", "true"), true);
  assert.equal(shouldUseSecureUserSessionCookie("production", "false"), false);
  assert.equal(shouldUseSecureUserSessionCookie("production", "False"), true);
  assert.equal(shouldUseSecureUserSessionCookie("development", undefined), false);
  assert.equal(shouldUseSecureUserSessionCookie("development", "true"), true);
});

test("enables registration only with an explicitly configured invite code", () => {
  const inviteCode = "probly-private-code-2026";

  assert.equal(isRegistrationInviteCodeConfigured(undefined), false);
  assert.equal(isRegistrationInviteCodeConfigured("too-short"), false);
  assert.equal(isRegistrationInviteCodeConfigured(inviteCode), true);
  assert.equal(verifyRegistrationInviteCode(inviteCode, inviteCode), true);
  assert.equal(verifyRegistrationInviteCode(`  ${inviteCode}  `, inviteCode), true);
  assert.equal(verifyRegistrationInviteCode("Probly-private-code-2026", inviteCode), false);
  assert.equal(verifyRegistrationInviteCode(inviteCode, undefined), false);
});

test("normalizes and validates account handles", () => {
  assert.equal(normalizeUserHandle("  Nova-Insight "), "nova-insight");
  assert.equal(isUserHandleValid("nova-insight"), true);
  assert.equal(isUserHandleValid("ab"), false);
  assert.equal(isUserHandleValid("-invalid"), false);
  assert.equal(isUserHandleValid("invalid_name"), false);
});

test("allows only same-origin return paths", () => {
  assert.equal(getSafeReturnPath("/events/example?from=login"), "/events/example?from=login");
  assert.equal(getSafeReturnPath("https://example.com"), "/");
  assert.equal(getSafeReturnPath("//example.com/path"), "/");
  assert.equal(getSafeReturnPath("/\\example.com/path"), "/");
  assert.equal(getSafeReturnPath(undefined), "/");
});
