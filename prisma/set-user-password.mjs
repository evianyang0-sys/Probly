import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import { hashUserPassword, normalizeUserHandle } from "../lib/user-auth-token.ts";

function getArgument(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const handle = normalizeUserHandle(getArgument("handle") ?? "");
const role = getArgument("role") ?? "user";
const password = process.env.PROBLY_ACCOUNT_PASSWORD ?? "";

if (!handle) {
  throw new Error("Provide --handle <user-handle>.");
}
if (role !== "user" && role !== "admin") {
  throw new Error("Role must be user or admin.");
}
if (!password) {
  throw new Error("Set PROBLY_ACCOUNT_PASSWORD before running this command.");
}

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

try {
  const user = await prisma.user.findUnique({ where: { handle }, select: { id: true } });
  if (!user) {
    throw new Error(`No user found for handle ${handle}.`);
  }

  const passwordHash = await hashUserPassword(password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { role } }),
    prisma.userCredential.upsert({
      where: { userId: user.id },
      create: { userId: user.id, passwordHash },
      update: { passwordHash }
    }),
    prisma.userSession.deleteMany({ where: { userId: user.id } })
  ]);

  console.log(`Updated credentials for ${handle} with role ${role}.`);
} finally {
  await prisma.$disconnect();
}
