import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export const minimumUserPasswordLength = 12;
export const maximumUserPasswordLength = 128;
export const minimumRegistrationInviteCodeLength = 16;
export const maximumRegistrationInviteCodeLength = 128;
export const userSessionDurationSeconds = 30 * 24 * 60 * 60;

const passwordHashVersion = "scrypt-v1";
const passwordKeyLength = 64;
const scryptOptions = {
  N: 16_384,
  r: 8,
  p: 1,
  maxmem: 64 * 1024 * 1024
};

function derivePasswordKey(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, passwordKeyLength, scryptOptions, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(derivedKey);
    });
  });
}

export function isPasswordLengthValid(password: string) {
  return password.length >= minimumUserPasswordLength && password.length <= maximumUserPasswordLength;
}

export async function hashUserPassword(password: string) {
  if (!isPasswordLengthValid(password)) {
    throw new Error("Password length is invalid.");
  }

  const salt = randomBytes(16);
  const derivedKey = await derivePasswordKey(password, salt);
  return `${passwordHashVersion}$${salt.toString("base64url")}$${derivedKey.toString("base64url")}`;
}

export async function verifyUserPassword(password: string, storedHash: string) {
  const [version, saltValue, keyValue, ...unexpectedParts] = storedHash.split("$");
  if (
    version !== passwordHashVersion ||
    !saltValue ||
    !keyValue ||
    unexpectedParts.length > 0 ||
    !isPasswordLengthValid(password)
  ) {
    return false;
  }

  try {
    const expectedKey = Buffer.from(keyValue, "base64url");
    if (expectedKey.length !== passwordKeyLength) {
      return false;
    }

    const actualKey = await derivePasswordKey(password, Buffer.from(saltValue, "base64url"));
    return timingSafeEqual(actualKey, expectedKey);
  } catch {
    return false;
  }
}

export function createUserSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashUserSessionToken(token: string) {
  return createHash("sha256").update(token).digest("base64url");
}

function normalizeRegistrationInviteCode(value: string | undefined) {
  return value?.trim() ?? "";
}

export function isRegistrationInviteCodeConfigured(
  configuredValue = process.env.PROBLY_REGISTRATION_INVITE_CODE
) {
  const inviteCode = normalizeRegistrationInviteCode(configuredValue);
  return (
    inviteCode.length >= minimumRegistrationInviteCodeLength &&
    inviteCode.length <= maximumRegistrationInviteCodeLength
  );
}

export function verifyRegistrationInviteCode(
  submittedValue: string,
  configuredValue = process.env.PROBLY_REGISTRATION_INVITE_CODE
) {
  const submittedCode = normalizeRegistrationInviteCode(submittedValue);
  const configuredCode = normalizeRegistrationInviteCode(configuredValue);
  const submittedHash = createHash("sha256").update(submittedCode).digest();
  const configuredHash = createHash("sha256").update(configuredCode).digest();

  return (
    isRegistrationInviteCodeConfigured(configuredCode) &&
    submittedCode.length <= maximumRegistrationInviteCodeLength &&
    timingSafeEqual(submittedHash, configuredHash)
  );
}

export function shouldUseSecureUserSessionCookie(
  nodeEnvironment = process.env.NODE_ENV,
  configuredValue = process.env.PROBLY_SESSION_COOKIE_SECURE
) {
  if (configuredValue === "true") {
    return true;
  }
  if (configuredValue === "false") {
    return false;
  }
  return nodeEnvironment === "production";
}

export function normalizeUserHandle(value: string) {
  return value.trim().toLowerCase();
}

export function isUserHandleValid(value: string) {
  return /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])?$/.test(value);
}

export function getSafeReturnPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/";
  }

  try {
    const baseUrl = new URL("http://probly.local");
    const returnUrl = new URL(value, baseUrl);
    if (returnUrl.origin !== baseUrl.origin) {
      return "/";
    }

    return `${returnUrl.pathname}${returnUrl.search}`;
  } catch {
    return "/";
  }
}
