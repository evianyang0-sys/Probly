import { existsSync } from "node:fs";
import Database from "better-sqlite3";
import { getDatabasePath } from "./database-path.mjs";

const databasePath = getDatabasePath();
if (!existsSync(databasePath)) {
  throw new Error(`SQLite database does not exist at ${databasePath}. Run db:init first.`);
}

const db = new Database(databasePath);
db.pragma("foreign_keys = ON");

const userColumns = db.prepare('PRAGMA table_info("User")').all();
const hasRoleColumn = userColumns.some((column) => column.name === "role");

const migrate = db.transaction(() => {
  if (!hasRoleColumn) {
    db.exec('ALTER TABLE "User" ADD COLUMN "role" TEXT NOT NULL DEFAULT \'user\'');
    db.prepare('UPDATE "User" SET "role" = ? WHERE "id" = ?').run("admin", "mock-current-user");
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS "UserCredential" (
      "userId" TEXT NOT NULL PRIMARY KEY,
      "passwordHash" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL,
      CONSTRAINT "UserCredential_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User" ("id")
        ON DELETE CASCADE ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS "UserSession" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "tokenHash" TEXT NOT NULL,
      "expiresAt" DATETIME NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "UserSession_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User" ("id")
        ON DELETE CASCADE ON UPDATE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "UserSession_tokenHash_key" ON "UserSession"("tokenHash");
    CREATE INDEX IF NOT EXISTS "UserSession_userId_idx" ON "UserSession"("userId");
    CREATE INDEX IF NOT EXISTS "UserSession_expiresAt_idx" ON "UserSession"("expiresAt");
  `);

  db.prepare('UPDATE "User" SET "role" = ? WHERE "role" NOT IN (?, ?)').run("user", "user", "admin");
});

migrate();
db.close();

console.log(`Applied account and RBAC migration to ${databasePath}`);
