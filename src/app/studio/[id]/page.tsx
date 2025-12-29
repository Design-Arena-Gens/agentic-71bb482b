import { notFound } from "next/navigation";
import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { getVideoJobById, listAutomationRunsForJob } from "@/lib/db/queries";
import { StatusBadge } from "@/components/status-badge";
import { ScheduleForm, GenerateAssetsButton } from "@/components/studio/schedule-form";
import type { VideoJobStatus } from "@/lib/db/schema";

interface StudioDetailPageProps {
  params: {
    id: string;
  };
}

export default async function StudioDetailPage({ params }: StudioDetailPageProps) {
  const job = await getVideoJobById(params.id);
  if (!job) {
    notFound();
  }

  const runs = await listAutomationRunsForJob(job.id);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <Link href="/studio" className="text-xs font-semibold text-purple-300 transition hover:text-purple-100">
            ← Back to studio
          </Link>
          <h1 className="mt-3 text-3xl font-semibold text-white">{job.title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">{job.description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
            <StatusBadge status={job.status as VideoJobStatus} />
            {job.youtubeVideoId && (
              <a
                href={`https://youtube.com/watch?v=${job.youtubeVideoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-slate-700 px-3 py-1 text-slate-300 transition hover:border-slate-500 hover:text-white"
              >
                View on YouTube
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-3 text-xs text-slate-500">
          <div>
            <p className="font-semibold text-slate-300">Created</p>
            <p>{job.createdAt ? format(job.createdAt, "PPpp") : "—"}</p>
          </div>
          <div>
            <p className="font-semibold text-slate-300">Scheduled run</p>
            <p>
              {job.scheduledFor
                ? `${format(job.scheduledFor, "PPpp")} (${formatDistanceToNow(job.scheduledFor, { addSuffix: true })})`
                : "Not scheduled"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <section className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6">
            <header className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Narration script</h2>
              <GenerateAssetsButton jobId={job.id} />
            </header>
            <article className="mt-4 space-y-4 whitespace-pre-wrap rounded-2xl border border-slate-800 bg-slate-950/40 p-5 text-sm leading-relaxed text-slate-200">
              {job.script ?? "Script not generated yet."}
            </article>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6">
            <h2 className="text-lg font-semibold text-white">Storyboard beats</h2>
            <div className="mt-4 space-y-4">
              {(job.storyboard ?? []).map((beat, index) => (
                <div
                  key={beat.id ?? index}
                  className="rounded-2xl border border-slate-800 bg-slate-950/40 p-5 text-sm text-slate-200"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-white">{beat.headline}</h3>
                    <span className="text-xs text-slate-500">{Math.round(beat.durationSeconds)}s</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-300">{beat.narration}</p>
                  <div className="mt-3 text-xs text-slate-400">
                    <p className="font-semibold uppercase tracking-wide text-slate-500">Shot ideas</p>
                    <ul className="mt-2 space-y-1">
                      {beat.shotIdeas.map((idea) => (
                        <li key={idea} className="flex items-start gap-2">
                          <span className="mt-[6px] h-1 w-1 rounded-full bg-purple-400" />
                          <span>{idea}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}

              {(job.storyboard?.length ?? 0) === 0 && (
                <p className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/30 p-6 text-sm text-slate-400">
                  No storyboard yet. Generate a script to unlock beat generation.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <ScheduleForm
            jobId={job.id}
            scheduledFor={job.scheduledFor ?? null}
            publishAt={job.publishAt ?? null}
            timezone={job.timezone ?? undefined}
          />

          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <h2 className="text-sm font-semibold text-white">Generated assets</h2>
            <ul className="mt-4 space-y-3 text-xs text-slate-300">
              <li>
                <span className="font-semibold text-slate-400">Video</span>
                <p className="break-all text-slate-500">{job.videoPath ?? "—"}</p>
              </li>
              <li>
                <span className="font-semibold text-slate-400">Voiceover</span>
                <p className="break-all text-slate-500">{job.voiceoverPath ?? "—"}</p>
              </li>
              <li>
                <span className="font-semibold text-slate-400">Thumbnail</span>
                <p className="break-all text-slate-500">{job.thumbnailPath ?? "—"}</p>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <h2 className="text-sm font-semibold text-white">Automation history</h2>
            <div className="mt-4 space-y-4 text-xs text-slate-400">
              {runs.length === 0 && <p>No automation runs yet.</p>}
              {runs.map((run) => (
                <div key={run.id} className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="font-semibold capitalize">{run.status}</span>
                    <span>
                      {run.startedAt
                        ? format(run.startedAt, "PPpp")
                        : ""}
                    </span>
                  </div>
                  {run.error && <p className="mt-2 text-rose-400">{run.error}</p>}
                  {run.output && (
                    <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-[10px] text-slate-400">
                      {run.output}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
