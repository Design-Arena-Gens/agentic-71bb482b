import { access } from "node:fs/promises";
import { constants } from "node:fs";
import { randomUUID } from "node:crypto";
import { formatISO } from "date-fns";
import {
  createAutomationRun,
  listDueJobs,
  updateAutomationRun,
  updateVideoJob,
} from "../lib/db/queries";
import { buildVideoForBeats } from "../lib/video-generator";
import type { VideoAssemblyResult } from "../lib/video-generator";
import { uploadScheduledVideo } from "../lib/youtube";
import type { VideoJobStatus } from "../lib/db/schema";

const exists = async (filePath: string | null | undefined) => {
  if (!filePath) return false;
  try {
    await access(filePath, constants.F_OK);
    return true;
  } catch {
    return false;
  }
};

const updateStatus = async (id: string, status: VideoJobStatus, message?: string) => {
  await updateVideoJob(id, {
    status,
  });
  if (message) {
    console.log(`[${formatISO(new Date())}] job ${id}: ${message}`);
  }
};

export const runAgentTick = async () => {
  const dueJobs = await listDueJobs(new Date());
  if (!dueJobs.length) {
    console.log(`[${formatISO(new Date())}] No due jobs found.`);
    return;
  }

  for (const job of dueJobs) {
    const runId = randomUUID();
    await createAutomationRun(runId, job.id, "running");
    try {
      if (!job.storyboard || !job.script) {
        throw new Error("Job missing storyboard or script. Cannot generate assets.");
      }

      await updateStatus(job.id, "generating", "Generating media assets.");

      let videoPath = job.videoPath ?? null;
      let voiceoverPath = job.voiceoverPath ?? null;
      let thumbnailPath = job.thumbnailPath ?? null;
      let metadata: VideoAssemblyResult["metadata"] | null = null;

      const needsGeneration =
        !(await exists(videoPath)) ||
        !(await exists(voiceoverPath)) ||
        !(await exists(thumbnailPath));

      if (needsGeneration) {
        const result = await buildVideoForBeats(job.id, job.storyboard, job.script);
        videoPath = result.videoPath;
        voiceoverPath = result.voiceoverPath;
        thumbnailPath = result.thumbnailPath;
        metadata = result.metadata;
        await updateVideoJob(job.id, {
          videoPath,
          voiceoverPath,
          thumbnailPath,
          status: "ready",
        });
      } else {
        console.log(`[${job.id}] Reusing existing generated assets.`);
      }

      const info =
        metadata ??
        (await import("../lib/ai").then((mod) => mod.generateYoutubeMetadata(job.script!)));
      if (!info) {
        throw new Error("Unable to assemble YouTube metadata for upload.");
      }

      await updateStatus(job.id, "uploading", "Uploading to YouTube.");

      const uploadResult = await uploadScheduledVideo({
        title: info.title,
        description: info.description,
        tags: info.tags,
        videoPath: videoPath!,
        thumbnailPath: thumbnailPath!,
        publishAt: job.publishAt ?? job.scheduledFor ?? null,
        madeForKids: false,
      });

      await updateVideoJob(job.id, {
        status: uploadResult.status,
        youtubeVideoId: uploadResult.youtubeVideoId,
        publishAt: uploadResult.publishAt ?? job.publishAt ?? null,
      });

      await updateAutomationRun(runId, {
        status: "success",
        finishedAt: new Date(),
        output: JSON.stringify(uploadResult),
      });
      console.log(`[${job.id}] Upload complete => ${uploadResult.youtubeVideoId}`);
    } catch (error) {
      console.error(`[${job.id}] Failed`, error);
      await updateStatus(job.id, "failed");
      await updateAutomationRun(runId, {
        status: "failed",
        finishedAt: new Date(),
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
};

const runLoop = async () => {
  await runAgentTick();
};

if (require.main === module) {
  runLoop()
    .then(() => {
      console.log("Agent tick complete.");
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
