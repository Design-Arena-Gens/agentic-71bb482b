import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { videoJobs, automationRuns } from "./schema";

const dataDir = join(process.cwd(), "data");
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

const databasePath =
  process.env.DATABASE_PATH ?? join(dataDir, process.env.NODE_ENV === "test" ? "test.db" : "app.db");

const sqlite = new Database(databasePath);
sqlite.pragma("journal_mode = WAL");

sqlite
  .prepare(
    `CREATE TABLE IF NOT EXISTS video_jobs (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      keywords TEXT,
      script TEXT,
      storyboard TEXT,
      voiceover_path TEXT,
      video_path TEXT,
      thumbnail_path TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      scheduled_for INTEGER,
      timezone TEXT DEFAULT 'UTC',
      youtube_video_id TEXT,
      publish_at INTEGER,
      created_at INTEGER NOT NULL DEFAULT (strftime('%s','now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
    )`,
  )
  .run();

sqlite
  .prepare(
    `CREATE TABLE IF NOT EXISTS automation_runs (
      id TEXT PRIMARY KEY,
      job_id TEXT NOT NULL REFERENCES video_jobs(id) ON DELETE CASCADE,
      started_at INTEGER NOT NULL DEFAULT (strftime('%s','now')),
      finished_at INTEGER,
      status TEXT NOT NULL DEFAULT 'queued',
      output TEXT,
      error TEXT
    )`,
  )
  .run();

export const db = drizzle(sqlite, {
  schema: {
    videoJobs,
    automationRuns,
  },
});
