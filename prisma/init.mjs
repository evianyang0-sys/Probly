import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

function readDatabaseUrl() {
  const envPath = path.join(process.cwd(), ".env");
  if (!existsSync(envPath)) {
    return "file:./prisma/dev.db";
  }

  const match = readFileSync(envPath, "utf8").match(/^DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
  return match?.[1] ?? "file:./prisma/dev.db";
}

function resolveSqlitePath(databaseUrl) {
  if (!databaseUrl.startsWith("file:")) {
    throw new Error("Probly local Core currently expects a SQLite file: DATABASE_URL.");
  }

  const filePath = databaseUrl.slice("file:".length);
  return path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
}

const databasePath = resolveSqlitePath(readDatabaseUrl());
mkdirSync(path.dirname(databasePath), { recursive: true });

if (existsSync(databasePath)) {
  rmSync(databasePath);
}

const prismaCli = path.join(process.cwd(), "node_modules", "prisma", "build", "index.js");

const schemaSql = execFileSync(
  process.execPath,
  [prismaCli, "migrate", "diff", "--from-empty", "--to-schema", "prisma/schema.prisma", "--script"],
  { cwd: process.cwd(), encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }
);

const db = new Database(databasePath);
db.pragma("foreign_keys = ON");
db.exec(schemaSql);
db.close();

console.log(`Initialized SQLite database at ${databasePath}`);
