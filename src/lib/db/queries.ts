import { eq, desc, and, gte, notInArray, lte, isNotNull } from "drizzle-orm";
import { db } from "./index";
import { automationRuns, videoJobs } from "./schema";
import type { StoryboardBeat, VideoJobStatus } from "./schema";

export interface CreateVideoJobInput {
  title: string;
  description?: string;
  keywords?: string[];
  scheduledFor?: Date | null;
  timezone?: string;
  publishAt?: Date | null;
}

export interface UpdateVideoJobInput {
  title?: string;
  description?: string | null;
  keywords?: string[] | null;
  script?: string | null;
  storyboard?: StoryboardBeat[] | null;
  voiceoverPath?: string | null;
  videoPath?: string | null;
  thumbnailPath?: string | null;
  status?: VideoJobStatus;
  scheduledFor?: Date | null;
  timezone?: string | null;
  publishAt?: Date | null;
  youtubeVideoId?: string | null;
}

export const createVideoJob = async (id: string, input: CreateVideoJobInput) => {
  await db
    .insert(videoJobs)
    .values({
      id,
      title: input.title,
      description: input.description ?? null,
      keywords: input.keywords ?? null,
      scheduledFor: input.scheduledFor ?? null,
      timezone: input.timezone ?? "UTC",
      publishAt: input.publishAt ?? null,
    })
    .run();

  return getVideoJobById(id);
};

export const listVideoJobs = async () => {
  const rows = await db.select().from(videoJobs).orderBy(desc(videoJobs.createdAt));
  return rows;
};

export const listUpcomingJobs = async () => {
  const now = new Date();
  const rows = await db
    .select()
    .from(videoJobs)
    .where(and(isNotNull(videoJobs.scheduledFor), notInArray(videoJobs.status, ["uploaded", "failed"]), gte(videoJobs.scheduledFor, now)))
    .orderBy(videoJobs.scheduledFor);
  return rows;
};

export const listDueJobs = async (reference: Date) => {
  const rows = await db
    .select()
    .from(videoJobs)
    .where(and(isNotNull(videoJobs.scheduledFor), lte(videoJobs.scheduledFor, reference), notInArray(videoJobs.status, ["uploaded", "failed"])))
    .orderBy(desc(videoJobs.scheduledFor));
  return rows;
};

export const getVideoJobById = async (id: string) => {
  const [job] = await db.select().from(videoJobs).where(eq(videoJobs.id, id));
  return job ?? null;
};

export const updateVideoJob = async (id: string, input: UpdateVideoJobInput) => {
  const updatePayload: Record<string, unknown> = {
    updatedAt: new Date(),
  };

  if (Object.prototype.hasOwnProperty.call(input, "title")) {
    updatePayload.title = input.title;
  }
  if (Object.prototype.hasOwnProperty.call(input, "description")) {
    updatePayload.description = input.description ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(input, "keywords")) {
    updatePayload.keywords = input.keywords ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(input, "script")) {
    updatePayload.script = input.script ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(input, "storyboard")) {
    updatePayload.storyboard = input.storyboard ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(input, "voiceoverPath")) {
    updatePayload.voiceoverPath = input.voiceoverPath ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(input, "videoPath")) {
    updatePayload.videoPath = input.videoPath ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(input, "thumbnailPath")) {
    updatePayload.thumbnailPath = input.thumbnailPath ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(input, "status")) {
    updatePayload.status = input.status;
  }
  if (Object.prototype.hasOwnProperty.call(input, "scheduledFor")) {
    updatePayload.scheduledFor = input.scheduledFor ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(input, "timezone")) {
    updatePayload.timezone = input.timezone ?? "UTC";
  }
  if (Object.prototype.hasOwnProperty.call(input, "publishAt")) {
    updatePayload.publishAt = input.publishAt ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(input, "youtubeVideoId")) {
    updatePayload.youtubeVideoId = input.youtubeVideoId ?? null;
  }

  await db
    .update(videoJobs)
    .set(updatePayload)
    .where(eq(videoJobs.id, id))
    .run();

  return getVideoJobById(id);
};

export const createAutomationRun = async (
  id: string,
  jobId: string,
  status: string = "queued",
  output?: string | null,
  error?: string | null,
) => {
  await db
    .insert(automationRuns)
    .values({
      id,
      jobId,
      status,
      output: output ?? null,
      error: error ?? null,
    })
    .run();

  return getAutomationRunById(id);
};

export const updateAutomationRun = async (
  id: string,
  input: Partial<{
    status: string;
    output: string | null;
    error: string | null;
    finishedAt: Date | null;
  }>,
) => {
  await db
    .update(automationRuns)
    .set({
      ...input,
    })
    .where(eq(automationRuns.id, id))
    .run();

  return getAutomationRunById(id);
};

export const getAutomationRunById = async (id: string) => {
  const [row] = await db.select().from(automationRuns).where(eq(automationRuns.id, id));
  return row ?? null;
};

export const listAutomationRunsForJob = async (jobId: string) => {
  const rows = await db
    .select()
    .from(automationRuns)
    .where(eq(automationRuns.jobId, jobId))
    .orderBy(desc(automationRuns.startedAt));
  return rows;
};

export const listAutomationRuns = async () => {
  const rows = await db
    .select({
      run: automationRuns,
      job: videoJobs,
    })
    .from(automationRuns)
    .leftJoin(videoJobs, eq(automationRuns.jobId, videoJobs.id))
    .orderBy(desc(automationRuns.startedAt));
  return rows;
};
