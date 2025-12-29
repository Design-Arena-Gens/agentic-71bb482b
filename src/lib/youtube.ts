import { createReadStream } from "node:fs";
import { google } from "googleapis";
import type { VideoJobStatus } from "./db/schema";

export interface UploadPayload {
  title: string;
  description: string;
  tags: string[];
  videoPath: string;
  thumbnailPath: string;
  publishAt?: Date | null;
  madeForKids?: boolean;
  defaultLanguage?: string;
}

const getOAuthClient = () => {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const redirectUri = process.env.YOUTUBE_REDIRECT_URI;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !redirectUri || !refreshToken) {
    throw new Error("YouTube OAuth credentials missing. Set YOUTUBE_CLIENT_ID, SECRET, REDIRECT_URI, REFRESH_TOKEN.");
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  return oauth2Client;
};

export const getYoutubeClient = () => {
  const auth = getOAuthClient();
  return google.youtube({
    version: "v3",
    auth,
  });
};

export interface UploadResult {
  status: VideoJobStatus;
  youtubeVideoId: string;
  publishAt?: Date | null;
}

export const uploadScheduledVideo = async (payload: UploadPayload): Promise<UploadResult> => {
  const youtube = getYoutubeClient();

  const response = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: payload.title,
        description: payload.description,
        tags: payload.tags,
        defaultLanguage: payload.defaultLanguage ?? "en",
        categoryId: "15", // Pets & Animals
      },
      status: {
        privacyStatus: payload.publishAt ? "private" : "public",
        publishAt: payload.publishAt?.toISOString() ?? undefined,
        selfDeclaredMadeForKids: payload.madeForKids ?? false,
      },
    },
    media: {
      body: createReadStream(payload.videoPath),
    },
  });

  const videoId = response.data.id;
  if (!videoId) {
    throw new Error("Failed to upload video: no id returned.");
  }

  await youtube.thumbnails.set({
    videoId,
    media: {
      body: createReadStream(payload.thumbnailPath),
    },
  });

  return {
    status: payload.publishAt ? "scheduled" : "uploaded",
    youtubeVideoId: videoId,
    publishAt: payload.publishAt ?? null,
  };
};
