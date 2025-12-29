"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createVideoJob, getVideoJobById, updateVideoJob } from "@/lib/db/queries";
import { generateVideoBlueprint } from "@/lib/ai";
import { buildVideoForBeats } from "@/lib/video-generator";

const createSchema = z.object({
  theme: z.string().min(5, "Describe the cat storyline you want to tell."),
  hook: z.string().optional(),
  duration: z.coerce.number().min(15).max(180).default(60),
  keywords: z
    .string()
    .optional()
    .transform((value) => (value ? value.split(",").map((item) => item.trim()).filter(Boolean) : [])),
  scheduledFor: z
    .string()
    .optional()
    .transform((value) => (value ? new Date(value) : null)),
  timezone: z.string().optional().default("UTC"),
});

export const createVideoJobAction = async (_: unknown, formData: FormData) => {
  const parsed = createSchema.safeParse({
    theme: formData.get("theme"),
    hook: formData.get("hook"),
    duration: formData.get("duration") ?? "60",
    keywords: formData.get("keywords"),
    scheduledFor: formData.get("scheduledFor"),
    timezone: formData.get("timezone") ?? "UTC",
  });

  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const payload = parsed.data;
  const jobId = randomUUID();

  await createVideoJob(jobId, {
    title: payload.theme,
    description: payload.hook ?? undefined,
    keywords: payload.keywords,
    scheduledFor: payload.scheduledFor,
    timezone: payload.timezone,
  });

  try {
    const blueprint = await generateVideoBlueprint({
      theme: payload.theme,
      hook: payload.hook,
      durationTarget: payload.duration,
      keywords: payload.keywords,
    });

    await updateVideoJob(jobId, {
      title: blueprint.title,
      description: blueprint.description,
      keywords: blueprint.keywords,
      script: blueprint.script,
      storyboard: blueprint.beats,
      status: "ready",
    });
  } catch (error) {
    await updateVideoJob(jobId, {
      status: "failed",
    });

    return {
      ok: false,
      errors: {
        theme: [
          error instanceof Error
            ? error.message
            : "Something went wrong while generating the script.",
        ],
      },
    };
  }

  revalidatePath("/");
  revalidatePath("/studio");
  redirect(`/studio/${jobId}`);
};

const updateScheduleSchema = z.object({
  jobId: z.string().uuid(),
  scheduledFor: z
    .string()
    .optional()
    .transform((value) => (value ? new Date(value) : null)),
  publishAt: z
    .string()
    .optional()
    .transform((value) => (value ? new Date(value) : null)),
  timezone: z.string().optional().default("UTC"),
});

export const updateJobSchedulingAction = async (_: unknown, formData: FormData) => {
  const parsed = updateScheduleSchema.safeParse({
    jobId: formData.get("jobId"),
    scheduledFor: formData.get("scheduledFor"),
    publishAt: formData.get("publishAt"),
    timezone: formData.get("timezone") ?? "UTC",
  });

  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const { jobId, scheduledFor, publishAt, timezone } = parsed.data;
  await updateVideoJob(jobId, {
    scheduledFor,
    publishAt,
    timezone,
    status: scheduledFor ? "scheduled" : "ready",
  });

  revalidatePath("/");
  revalidatePath("/studio");
  revalidatePath(`/studio/${jobId}`);

  return { ok: true };
};

const generateAssetsSchema = z.object({
  jobId: z.string().uuid(),
});

export const triggerAssetGenerationAction = async (_: unknown, formData: FormData) => {
  const parsed = generateAssetsSchema.safeParse({
    jobId: formData.get("jobId"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const job = await getVideoJobById(parsed.data.jobId);
  if (!job) {
    return {
      ok: false,
      errors: { jobId: ["Job not found."] },
    };
  }
  if (!job.storyboard || !job.script) {
    return {
      ok: false,
      errors: { jobId: ["Cannot generate assets before script/storyboard exists."] },
    };
  }

  await updateVideoJob(job.id, { status: "generating" });

  try {
    const assembly = await buildVideoForBeats(job.id, job.storyboard, job.script);
    await updateVideoJob(job.id, {
      videoPath: assembly.videoPath,
      voiceoverPath: assembly.voiceoverPath,
      thumbnailPath: assembly.thumbnailPath,
      status: "ready",
      title: assembly.metadata.title,
      description: assembly.metadata.description,
      keywords: assembly.metadata.tags,
    });
  } catch (error) {
    await updateVideoJob(job.id, { status: "failed" });
    return {
      ok: false,
      errors: {
        jobId: [
          error instanceof Error ? error.message : "Failed to generate media assets.",
        ],
      },
    };
  }

  revalidatePath("/");
  revalidatePath("/studio");
  revalidatePath(`/studio/${job.id}`);

  return { ok: true };
};
