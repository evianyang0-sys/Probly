import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export function readDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  const envPath = path.join(process.cwd(), ".env");
  if (!existsSync(envPath)) {
    return "file:./prisma/dev.db";
  }

  const match = readFileSync(envPath, "utf8").match(/^DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
  return match?.[1] ?? "file:./prisma/dev.db";
}

export function resolveSqlitePath(databaseUrl) {
  if (!databaseUrl.startsWith("file:")) {
    throw new Error("Probly currently expects a SQLite file: DATABASE_URL.");
  }

  const filePath = databaseUrl.slice("file:".length);
  return path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
}

export function getDatabasePath() {
  return resolveSqlitePath(readDatabaseUrl());
}
