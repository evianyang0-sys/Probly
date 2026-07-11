import "server-only";

import { prisma } from "@/lib/prisma";

export function getAdminUsers() {
  return prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      handle: true,
      role: true,
      createdAt: true,
      credential: { select: { userId: true } },
      _count: { select: { predictions: true, sessions: true } }
    }
  });
}
