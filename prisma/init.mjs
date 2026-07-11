import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { getDatabasePath } from "./database-path.mjs";

const databasePath = getDatabasePath();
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
