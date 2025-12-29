export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-white">Automation settings</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Configure API credentials and environment variables before running the scheduler or
          deploying to Vercel.
        </p>
      </header>

      <section className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-300">
        <article>
          <h2 className="text-base font-semibold text-white">OpenAI (script + voiceover)</h2>
          <p className="mt-2 text-slate-400">
            Required for generating scripts, metadata, and narrated voiceovers. Without these keys,
            the pipeline falls back to templated copy and silent audio.
          </p>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li>
              <code>OPENAI_API_KEY</code> — main API key. Required for AI features.
            </li>
            <li>
              <code>OPENAI_MODEL</code> — optional override (defaults to <code>gpt-4o-mini</code>).
            </li>
            <li>
              <code>OPENAI_TTS_MODEL</code> and <code>OPENAI_TTS_VOICE</code> — customise the voice
              used for narration.
            </li>
          </ul>
        </article>

        <article>
          <h2 className="text-base font-semibold text-white">YouTube Data API (upload + schedule)</h2>
          <p className="mt-2 text-slate-400">
            Create an OAuth client from Google Cloud Console and provide a refresh token with
            YouTube upload scopes.
          </p>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li>
              <code>YOUTUBE_CLIENT_ID</code> &amp; <code>YOUTUBE_CLIENT_SECRET</code>
            </li>
            <li>
              <code>YOUTUBE_REDIRECT_URI</code> — must match the OAuth client configuration.
            </li>
            <li>
              <code>YOUTUBE_REFRESH_TOKEN</code> — long-lived token the agent uses to upload.
            </li>
          </ul>
        </article>

        <article>
          <h2 className="text-base font-semibold text-white">Runtime configuration</h2>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li>
              <code>DATABASE_PATH</code> — optional custom SQLite path (defaults to
              <code>./data/app.db</code>).
            </li>
            <li>
              <code>AGENT_STORAGE_PATH</code> — where generated media is written (defaults to
              <code>./storage</code>).
            </li>
          </ul>
          <p className="mt-3 text-xs text-slate-500">
            Run the automation worker locally with <code>npm run agent</code> or trigger it via
            cron. Ensure the worker has read/write access to the storage directory.
          </p>
        </article>
      </section>
    </div>
  );
}

