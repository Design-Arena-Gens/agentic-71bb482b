import OpenAI from "openai";
import type { StoryboardBeat } from "./db/schema";

const DEFAULT_MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

const getClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  return new OpenAI({
    apiKey,
  });
};

export interface GeneratedScript {
  title: string;
  description: string;
  keywords: string[];
  script: string;
  beats: StoryboardBeat[];
}

export const generateVideoBlueprint = async (idea: {
  theme: string;
  hook?: string;
  durationTarget?: number;
  keywords?: string[];
}): Promise<GeneratedScript> => {
  const client = getClient();
  if (!client) {
    const fallbackBeats: StoryboardBeat[] = [
      {
        id: "hook",
        headline: "Unbelievable Cat Talent",
        narration: `You will NOT believe what this cat can do... meet ${idea.theme} in 3...2...1!`,
        shotIdeas: [
          "Close-up of a curious cat peeking around a corner",
          "Animated text overlay: 'wait for it...'",
        ],
        durationSeconds: 6,
      },
      {
        id: "talent",
        headline: "Talent Reveal",
        narration:
          "Watch those paws in action—this kitty has trained for weeks to master the cutest trick online.",
        shotIdeas: [
          "Slow-motion shot of the cat performing a playful move",
          "Overlay sparkles and confetti animations",
        ],
        durationSeconds: 9,
      },
      {
        id: "twist",
        headline: "Plot Twist",
        narration:
          "But here's the twist... the cat actually taught the human! Look at that smug little grin.",
        shotIdeas: [
          "Split shot of cat vs human mimicry",
          "Zoom into the cat's proud expression",
        ],
        durationSeconds: 7,
      },
      {
        id: "cta",
        headline: "Call to Action",
        narration: "Smash that like button if your cat runs your household too!",
        shotIdeas: [
          "Cat boops the camera lens",
          "On-screen animated CTA with paw prints",
        ],
        durationSeconds: 5,
      },
    ];

    return {
      title: `Cat Power: ${idea.theme}`,
      description:
        "Dive into this ultra-viral cat moment captured by Catapult Studios. Share with every cat parent you know!",
      keywords: idea.keywords?.length ? idea.keywords : ["viral cat video", "funny cats", "cat trick"],
      script: fallbackBeats.map((beat) => beat.narration).join("\n\n"),
      beats: fallbackBeats,
    };
  }

  const response = await client.chat.completions.create({
    model: DEFAULT_MODEL,
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content:
          "You are a world-class cat video producer. You craft viral-worthy YouTube Short scripts about cats that are playful, surprising, and packed with irresistible hooks. Always respond with valid JSON matching the schema.",
      },
      {
        role: "user",
        content: JSON.stringify({
          idea: idea.theme,
          hook: idea.hook,
          duration_target: idea.durationTarget ?? 55,
          keywords: idea.keywords,
        }),
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "cat_video_blueprint",
        schema: {
          type: "object",
          required: ["title", "description", "keywords", "script", "beats"],
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            keywords: {
              type: "array",
              items: { type: "string" },
            },
            script: { type: "string" },
            beats: {
              type: "array",
              items: {
                type: "object",
                required: ["id", "headline", "narration", "shotIdeas", "durationSeconds"],
                properties: {
                  id: { type: "string" },
                  headline: { type: "string" },
                  narration: { type: "string" },
                  shotIdeas: {
                    type: "array",
                    items: { type: "string" },
                  },
                  durationSeconds: { type: "number" },
                },
              },
            },
          },
        },
      },
    },
  });

  const text = response.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) {
    throw new Error("OpenAI did not return any content.");
  }

  const parsed = JSON.parse(text);
  return parsed as GeneratedScript;
};

export interface GeneratedMetadata {
  title: string;
  description: string;
  tags: string[];
}

export const generateYoutubeMetadata = async (script: string): Promise<GeneratedMetadata> => {
  const client = getClient();
  if (!client) {
    return {
      title: "Viral Cat Moments That Melt Hearts",
      description:
        "Cats being absolute icons. Witness the moment this furry superstar goes viral. Comment with your cat's best trick!",
      tags: ["cats", "funny cats", "viral video", "cat tricks"],
    };
  }
  const response = await client.chat.completions.create({
    model: DEFAULT_MODEL,
    temperature: 0.6,
    messages: [
      {
        role: "system",
        content:
          "You are an SEO expert specialising in viral cat videos. Craft irresistible YouTube metadata with strong hooks, story curiosity, and CTA.",
      },
      {
        role: "user",
        content: script,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "youtube_metadata",
        schema: {
          type: "object",
          required: ["title", "description", "tags"],
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            tags: {
              type: "array",
              items: { type: "string" },
            },
          },
        },
      },
    },
  });

  const text = response.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) {
    throw new Error("OpenAI did not return metadata.");
  }

  const parsed = JSON.parse(text);
  return parsed as GeneratedMetadata;
};
