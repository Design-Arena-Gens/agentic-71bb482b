import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { listVideoJobs, listUpcomingJobs } from "@/lib/db/queries";
import type { VideoJobStatus } from "@/lib/db/schema";
import { StatusBadge } from "@/components/status-badge";
import { Rocket, Clock, UploadCloud, AlertTriangle, CalendarPlus } from "lucide-react";

const countByStatus = (jobs: Awaited<ReturnType<typeof listVideoJobs>>) => {
  return jobs.reduce<Record<string, number>>((acc, job) => {
    acc[job.status] = (acc[job.status] ?? 0) + 1;
    return acc;
  }, {});
};

export default async function DashboardPage() {
  const jobs = await listVideoJobs();
  const upcoming = await listUpcomingJobs();
  const stats = countByStatus(jobs);

  return (
    <div className="space-y-10">
      <section className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            Viral Cat Studio Dashboard
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Monitor your automations, schedule new uploads, and keep the cat content pipeline
            humming.
          </p>
        </div>
        <Link
          href="/studio"
          className="inline-flex items-center gap-2 rounded-full border border-purple-500/60 bg-purple-500/10 px-4 py-2 text-sm font-semibold text-purple-200 transition hover:border-purple-400 hover:bg-purple-500/20"
        >
          <CalendarPlus className="h-4 w-4" />
          Launch Cat Studio
        </Link>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>Total videos</span>
            <Rocket className="h-4 w-4 text-purple-300" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">{jobs.length}</p>
          <p className="mt-2 text-xs text-slate-500">All jobs in your pipeline</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>Scheduled uploads</span>
            <Clock className="h-4 w-4 text-amber-300" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">{upcoming.length}</p>
          <p className="mt-2 text-xs text-slate-500">Ready to publish on autopilot</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>Uploaded</span>
            <UploadCloud className="h-4 w-4 text-emerald-300" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">{stats.uploaded ?? 0}</p>
          <p className="mt-2 text-xs text-slate-500">Published to your channel</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>Attention needed</span>
            <AlertTriangle className="h-4 w-4 text-rose-300" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">{stats.failed ?? 0}</p>
          <p className="mt-2 text-xs text-slate-500">Jobs that require manual review</p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/30 p-6">
        <header className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Upcoming releases</h3>
            <p className="text-xs text-slate-500">These will be uploaded automatically.</p>
          </div>
          <Link
            href="/automations"
            className="text-xs font-semibold text-purple-300 transition hover:text-purple-100"
          >
            View automation log →
          </Link>
        </header>

        <div className="mt-6 divide-y divide-slate-800/50">
          {upcoming.length === 0 && (
            <div className="py-8 text-sm text-slate-400">
              No videos are scheduled yet. Kick off a new cat storyline from the studio.
            </div>
          )}

          {upcoming.map((job) => (
            <article key={job.id} className="flex items-center justify-between gap-6 py-4">
              <div>
                <div className="flex items-center gap-3">
                  <h4 className="text-base font-medium text-white">{job.title}</h4>
                  <StatusBadge status={job.status as VideoJobStatus} />
                </div>
                <p className="mt-1 max-w-xl text-xs text-slate-400 line-clamp-2">
                  {job.description ?? "No description provided."}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end text-xs text-slate-400">
                {job.scheduledFor ? (
                  <>
                    <span className="font-medium text-slate-200">
                      {formatDistanceToNow(job.scheduledFor, { addSuffix: true })}
                    </span>
                    <span className="text-slate-500">
                      {job.scheduledFor.toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </>
                ) : (
                  <span>No schedule</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
