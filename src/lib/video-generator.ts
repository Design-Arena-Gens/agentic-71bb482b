import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import { constants } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import ffprobePath from "ffprobe-static";
import { generateYoutubeMetadata } from "./ai";
import type { StoryboardBeat } from "./db/schema";

if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}
if (ffprobePath.path) {
  ffmpeg.setFfprobePath(ffprobePath.path);
}

const STORAGE_ROOT = process.env.AGENT_STORAGE_PATH ?? join(process.cwd(), "storage");

const ensureDir = async (path: string) => {
  try {
    await access(path, constants.F_OK);
  } catch {
    await mkdir(path, { recursive: true });
  }
};

const fetchCatAsset = async (suffix: string) => {
  const url = `https://cataas.com/cat${suffix}?cacheBust=${randomUUID()}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch cat asset from ${url}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  return { buffer, mimeType: response.headers.get("content-type") ?? "image/jpeg" };
};

export interface VideoAssemblyResult {
  videoPath: string;
  voiceoverPath: string;
  thumbnailPath: string;
  metadata: Awaited<ReturnType<typeof generateYoutubeMetadata>>;
}

const writeConcatFile = async (
  frames: { path: string; duration: number }[],
  concatFilePath: string,
) => {
  const lines = frames
    .map((frame, index) => {
      const safePath = frame.path.replace(/'/g, "'\\''");
      const repeatLast = index === frames.length - 1;
      return [
        `file '${safePath}'`,
        `duration ${frame.duration.toFixed(3)}`,
        repeatLast ? `file '${safePath}'` : null,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");
  await writeFile(concatFilePath, lines, "utf-8");
};

const createSlideshowVideo = async (
  frames: { path: string; duration: number }[],
  outputPath: string,
  tempDir: string,
) => {
  const concatFile = join(tempDir, "frames.txt");
  await writeConcatFile(frames, concatFile);

  await new Promise<void>((resolve, reject) => {
    ffmpeg()
      .input(concatFile)
      .inputOptions(["-f concat", "-safe 0"])
      .outputOptions(["-vsync vfr", "-pix_fmt yuv420p"])
      .output(outputPath)
      .on("error", reject)
      .on("end", () => resolve())
      .run();
  });
};

const mergeVideoWithAudio = async ({
  videoPath,
  audioPath,
  outputPath,
}: {
  videoPath: string;
  audioPath: string;
  outputPath: string;
}) => {
  await new Promise<void>((resolve, reject) => {
    ffmpeg()
      .input(videoPath)
      .input(audioPath)
      .outputOptions(["-c:v copy", "-c:a aac", "-shortest"])
      .save(outputPath)
      .on("error", reject)
      .on("end", () => resolve());
  });
};

const synthesizeVoiceover = async (script: string, outputPath: string, durationSeconds: number) => {
  if (!process.env.OPENAI_API_KEY) {
    // Fallback to silent audio track with soft ambient hum
    await new Promise<void>((resolve, reject) => {
      ffmpeg()
        .input("anullsrc=r=44100:cl=mono")
        .inputOptions(["-t", Math.max(durationSeconds, 30).toFixed(1)])
        .audioCodec("aac")
        .save(outputPath)
        .on("error", reject)
        .on("end", () => resolve());
    });
    return;
  }

  const { default: OpenAI } = await import("openai");
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.audio.speech.create({
    model: process.env.OPENAI_TTS_MODEL ?? "gpt-4o-mini-tts",
    voice: process.env.OPENAI_TTS_VOICE ?? "alloy",
    input: script,
  });
  const audioBuffer = Buffer.from(await response.arrayBuffer());
  await writeFile(outputPath, audioBuffer);
};

const createThumbnail = async (imagePath: string, outputPath: string) => {
  await new Promise<void>((resolve, reject) => {
    ffmpeg(imagePath)
      .outputOptions([
        "-vf",
        "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
      ])
      .frames(1)
      .save(outputPath)
      .on("error", reject)
      .on("end", () => resolve());
  });
};

export const buildVideoForBeats = async (jobId: string, beats: StoryboardBeat[], script: string) => {
  const jobDir = join(STORAGE_ROOT, jobId);
  await ensureDir(jobDir);

  const assetsDir = join(jobDir, "assets");
  await ensureDir(assetsDir);

  const mediaDir = join(jobDir, "media");
  await ensureDir(mediaDir);

  const downloadedImages: { path: string; duration: number }[] = [];

  let estimatedDuration = 0;

  for (const beat of beats) {
    const { buffer, mimeType } = await fetchCatAsset("/gif");
    const extension = mimeType.includes("gif")
      ? "gif"
      : mimeType.includes("png")
        ? "png"
        : "jpg";
    const imagePath = join(assetsDir, `${beat.id}.${extension}`);
    await writeFile(imagePath, buffer);
    downloadedImages.push({
      path: imagePath,
      duration: Math.max(3, Math.min(beat.durationSeconds ?? 4, 8)),
    });
    estimatedDuration += Math.max(3, Math.min(beat.durationSeconds ?? 4, 8));
  }

  const slideshowPath = join(mediaDir, "slideshow.mp4");
  await createSlideshowVideo(downloadedImages, slideshowPath, jobDir);

  const voiceoverPath = join(mediaDir, "voiceover.mp3");
  await synthesizeVoiceover(script, voiceoverPath, estimatedDuration);

  const videoPath = join(mediaDir, "final.mp4");
  await mergeVideoWithAudio({
    videoPath: slideshowPath,
    audioPath: voiceoverPath,
    outputPath: videoPath,
  });

  const thumbnailPath = join(mediaDir, "thumbnail.jpg");
  const heroFrame = downloadedImages[0]?.path;
  if (!heroFrame) {
    throw new Error("Failed to fetch cat media for thumbnail.");
  }
  await createThumbnail(heroFrame, thumbnailPath);

  const metadata = await generateYoutubeMetadata(script);

  return {
    videoPath,
    voiceoverPath,
    thumbnailPath,
    metadata,
  } satisfies VideoAssemblyResult;
};

export const readFileBuffer = async (filePath: string) => {
  const data = await readFile(filePath);
  return Buffer.from(data);
};
