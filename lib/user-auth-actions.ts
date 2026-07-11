"use server";

import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { clearUserSession, setUserSession } from "@/lib/user-auth";
import {
  getSafeReturnPath,
  hashUserPassword,
  isRegistrationInviteCodeConfigured,
  normalizeUserHandle,
  verifyRegistrationInviteCode,
  verifyUserPassword
} from "@/lib/user-auth-token";
import { defaultNewUserAvatarUrl, validateUserInvitation } from "@/lib/user-invitation-rules";

const fallbackPasswordHashPromise = hashUserPassword("probly-invalid-password");

function getLoginErrorUrl(returnPath: string) {
  const searchParams = new URLSearchParams({ error: "credentials", next: returnPath });
  return `/login?${searchParams}`;
}

function redirectToRegistration(error: string, returnPath: string): never {
  const searchParams = new URLSearchParams({ error, next: returnPath });
  redirect(`/register?${searchParams}`);
}

export async function loginUserAction(formData: FormData) {
  const nextValue = formData.get("next");
  const returnPath = getSafeReturnPath(typeof nextValue === "string" ? nextValue : undefined);
  const handleValue = formData.get("handle");
  const passwordValue = formData.get("password");
  const handle = normalizeUserHandle(typeof handleValue === "string" ? handleValue : "");
  const password = typeof passwordValue === "string" ? passwordValue : "";

  const user = handle
    ? await prisma.user.findUnique({
        where: { handle },
        select: {
          id: true,
          credential: { select: { passwordHash: true } }
        }
      })
    : null;

  const passwordHash = user?.credential?.passwordHash ?? await fallbackPasswordHashPromise;
  const passwordMatches = await verifyUserPassword(password, passwordHash);
  if (!user || !user.credential || !passwordMatches) {
    redirect(getLoginErrorUrl(returnPath));
  }

  await setUserSession(user.id);
  redirect(returnPath);
}

export async function logoutUserAction() {
  await clearUserSession();
  redirect("/login?loggedOut=1");
}

export async function registerUserAction(formData: FormData) {
  const nextValue = formData.get("next");
  const returnPath = getSafeReturnPath(typeof nextValue === "string" ? nextValue : "/me/predictions");
  if (!isRegistrationInviteCodeConfigured()) {
    redirectToRegistration("closed", returnPath);
  }

  const validation = validateUserInvitation({
    name: formData.get("name"),
    handle: formData.get("handle"),
    password: formData.get("password")
  });
  if (!validation.ok) {
    redirectToRegistration("invalid", returnPath);
  }

  const passwordConfirmation = formData.get("passwordConfirmation");
  if (passwordConfirmation !== validation.value.password) {
    redirectToRegistration("password", returnPath);
  }

  const inviteCodeValue = formData.get("inviteCode");
  const inviteCode = typeof inviteCodeValue === "string" ? inviteCodeValue : "";
  if (!verifyRegistrationInviteCode(inviteCode)) {
    redirectToRegistration("invite", returnPath);
  }

  const { name, handle, password } = validation.value;
  const passwordHash = await hashUserPassword(password);

  let user: { id: string };
  try {
    user = await prisma.user.create({
      data: {
        id: `user-${randomUUID()}`,
        name,
        handle,
        role: "user",
        avatarUrl: defaultNewUserAvatarUrl,
        credential: {
          create: { passwordHash }
        }
      },
      select: { id: true }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirectToRegistration("handle", returnPath);
    }
    throw error;
  }

  await setUserSession(user.id);
  redirect(returnPath);
}
