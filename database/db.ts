import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(
  fileURLToPath(import.meta.url)
);

const sqlite = new Database(
  process.env.DATABASE_PATH || path.join(__dirname, "placements.db")
);

sqlite.pragma("journal_mode = WAL");

const db = drizzle(sqlite);

export default db;
