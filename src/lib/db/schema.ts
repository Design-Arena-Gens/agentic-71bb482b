import { sql } from "drizzle-orm";
import {
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export type VideoJobStatus =
  | "draft"
  | "generating"
  | "ready"
  | "scheduled"
  | "uploading"
  | "uploaded"
  | "failed";

export interface StoryboardBeat {
  id: string;
  headline: string;
  narration: string;
  shotIdeas: string[];
  durationSeconds: number;
}

export const videoJobs = sqliteTable("video_jobs", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  keywords: text("keywords", { mode: "json" }).$type<string[] | null>(),
  script: text("script"),
  storyboard: text("storyboard", { mode: "json" }).$type<StoryboardBeat[] | null>(),
  voiceoverPath: text("voiceover_path"),
  videoPath: text("video_path"),
  thumbnailPath: text("thumbnail_path"),
  status: text("status").notNull().default("draft"),
  scheduledFor: integer("scheduled_for", { mode: "timestamp" }),
  timezone: text("timezone").default("UTC"),
  youtubeVideoId: text("youtube_video_id"),
  publishAt: integer("publish_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const automationRuns = sqliteTable("automation_runs", {
  id: text("id").primaryKey(),
  jobId: text("job_id")
    .notNull()
    .references(() => videoJobs.id, { onDelete: "cascade" }),
  startedAt: integer("started_at", { mode: "timestamp" })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  finishedAt: integer("finished_at", { mode: "timestamp" }),
  status: text("status")
    .notNull()
    .default("queued"),
  output: text("output"),
  error: text("error"),
});

