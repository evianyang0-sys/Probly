import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  createUserSessionToken,
  getSafeReturnPath,
  hashUserSessionToken,
  shouldUseSecureUserSessionCookie,
  userSessionDurationSeconds
} from "@/lib/user-auth-token";
import { canManageEvents, isUserRole } from "@/lib/user-roles";
import type { SessionUser } from "@/lib/types";

const userSessionCookie = "probly_user_session";

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(userSessionCookie)?.value;
  if (!token) {
    return null;
  }

  const session = await prisma.userSession.findUnique({
    where: { tokenHash: hashUserSessionToken(token) },
    select: {
      expiresAt: true,
      user: {
        select: {
          id: true,
          name: true,
          handle: true,
          avatarUrl: true,
          role: true
        }
      }
    }
  });

  if (!session || session.expiresAt <= new Date()) {
    return null;
  }

  return {
    ...session.user,
    role: isUserRole(session.user.role) ? session.user.role : "user"
  };
});

export async function requireUserSession(returnPath: string) {
  const currentUser = await getCurrentUser();
  if (currentUser) {
    return currentUser;
  }

  const searchParams = new URLSearchParams({
    error: "session",
    next: getSafeReturnPath(returnPath)
  });
  redirect(`/login?${searchParams}`);
}

export async function requireAdminUser(returnPath = "/admin/events") {
  const currentUser = await requireUserSession(returnPath);
  if (!canManageEvents(currentUser.role)) {
    redirect("/forbidden");
  }
  return currentUser;
}

export async function setUserSession(userId: string) {
  const token = createUserSessionToken();
  const tokenHash = hashUserSessionToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + userSessionDurationSeconds * 1000);
  const cookieStore = await cookies();
  const previousToken = cookieStore.get(userSessionCookie)?.value;

  await prisma.$transaction([
    prisma.userSession.deleteMany({ where: { expiresAt: { lte: now } } }),
    ...(previousToken
      ? [
          prisma.userSession.deleteMany({
            where: { tokenHash: hashUserSessionToken(previousToken) }
          })
        ]
      : []),
    prisma.userSession.create({
      data: {
        userId,
        tokenHash,
        expiresAt
      }
    })
  ]);

  cookieStore.set(userSessionCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureUserSessionCookie(),
    path: "/",
    maxAge: userSessionDurationSeconds
  });
}

export async function clearUserSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(userSessionCookie)?.value;
  if (token) {
    await prisma.userSession.deleteMany({
      where: { tokenHash: hashUserSessionToken(token) }
    });
  }
  cookieStore.delete(userSessionCookie);
}
