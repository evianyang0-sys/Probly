import {
  isPasswordLengthValid,
  isUserHandleValid,
  normalizeUserHandle
} from "./user-auth-token.ts";

export const maximumUserNameLength = 40;
export const defaultNewUserAvatarUrl = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80";

type InvitationInput = {
  name: unknown;
  handle: unknown;
  password: unknown;
};

export function validateUserInvitation(input: InvitationInput) {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const handle = normalizeUserHandle(typeof input.handle === "string" ? input.handle : "");
  const password = typeof input.password === "string" ? input.password : "";

  if (!name || name.length > maximumUserNameLength || !isUserHandleValid(handle) || !isPasswordLengthValid(password)) {
    return { ok: false as const };
  }

  return {
    ok: true as const,
    value: { name, handle, password }
  };
}
