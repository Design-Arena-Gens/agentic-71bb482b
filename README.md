## Catapult — Viral Cat Video Automation

Catapult is an end-to-end automation studio that generates viral-worthy cat videos, assembles media assets, and uploads them to YouTube on schedule.

### Features

- AI-assisted script, storyboard, and metadata generation tuned for cat virality
- Automatic fetching of cat footage, slideshow assembly, and AI voiceover
- Dashboard for monitoring pipeline health and automation runs
- Studio workspace to create ideas, tweak beats, and manage assets
- Scheduler with timezone support and YouTube upload orchestration
- Automation worker (`npm run agent`) that builds media and ships uploads

### Prerequisites

- Node.js 18+
- FFmpeg is bundled via `ffmpeg-static`
- SQLite write access to `./data/app.db` (overridable via `DATABASE_PATH`)

### Environment variables

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Script + metadata generation and voiceover synthesis |
| `OPENAI_MODEL` | Optional override (default `gpt-4o-mini`) |
| `OPENAI_TTS_MODEL` / `OPENAI_TTS_VOICE` | Optional TTS overrides (`gpt-4o-mini-tts` / `alloy`) |
| `YOUTUBE_CLIENT_ID` / `YOUTUBE_CLIENT_SECRET` | OAuth credentials from Google Cloud |
| `YOUTUBE_REDIRECT_URI` | Must match the OAuth client |
| `YOUTUBE_REFRESH_TOKEN` | Refresh token with YouTube upload scope |
| `DATABASE_PATH` | Optional custom SQLite absolute/relative path |
| `AGENT_STORAGE_PATH` | Directory for generated media (defaults to `./storage`) |

> Without OpenAI credentials the system falls back to templated scripts and silent audio.

### Scripts

```bash
# Run the web studio & dashboard
npm run dev

# Lint project
npm run lint

# Execute one agent tick (generate assets, upload due jobs)
npm run agent
```

### Workflow

1. Launch the dashboard on `http://localhost:3000`.
2. Create a storyline in **Studio**; the agent drafts the script & storyboard.
3. Optional: trigger media generation immediately.
4. Schedule the job and let the automation worker (`npm run agent`) build & upload.

### Deployment

The project is Vercel-ready. Ensure the environment variables above plus writable storage (e.g. mount to object storage or run the agent externally). After configuration:

```bash
npm run build
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-71bb482b
```

Run the automation worker separately (GitHub Action, server, or Vercel Cron hitting an API route that wraps `runAgentTick`).
