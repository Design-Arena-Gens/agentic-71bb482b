import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { listVideoJobs } from "@/lib/db/queries";
import type { VideoJobStatus } from "@/lib/db/schema";
import { NewJobForm } from "@/components/studio/new-job-form";
import { StatusBadge } from "@/components/status-badge";

export default async function StudioPage() {
  const jobs = await listVideoJobs();

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h2 className="text-3xl font-semibold tracking-tight text-white">Cat Studio</h2>
        <p className="max-w-2xl text-sm text-slate-400">
          Generate scripts, review storyboards, and hand off to the automation agent for video
          assembly and uploading.
        </p>
      </header>

      <NewJobForm />

      <section className="rounded-3xl border border-slate-800 bg-slate-900/30 p-6">
        <header className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Projects</h3>
          <span className="text-xs text-slate-500">{jobs.length} active jobs</span>
        </header>

        <div className="mt-6 divide-y divide-slate-800/50">
          {jobs.length === 0 && (
            <p className="py-10 text-sm text-slate-500">
              Nothing yet. Kick off your first viral cat adventure above.
            </p>
          )}

          {jobs.map((job) => (
            <article key={job.id} className="grid gap-4 py-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <div className="flex items-center gap-3">
                  <Link
                    href={`/studio/${job.id}`}
                    className="text-base font-medium text-white transition hover:text-purple-200"
                  >
                    {job.title}
                  </Link>
                  <StatusBadge status={job.status as VideoJobStatus} />
                </div>
                <p className="mt-2 text-sm text-slate-400 line-clamp-3">
                  {job.description ?? "No description yet."}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {(job.keywords ?? []).slice(0, 6).map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1 text-slate-300"
                    >
                      #{keyword}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between text-xs text-slate-500">
                <div>
                  <p className="font-semibold text-slate-300">Created</p>
                  <p>
                    {job.createdAt
                      ? formatDistanceToNow(job.createdAt, { addSuffix: true })
                      : "—"}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-300">Scheduled</p>
                  <p>
                    {job.scheduledFor
                      ? job.scheduledFor.toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : "Not scheduled"}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
