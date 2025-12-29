import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { listAutomationRuns } from "@/lib/db/queries";
import type { VideoJobStatus } from "@/lib/db/schema";
import { StatusBadge } from "@/components/status-badge";

export default async function AutomationsPage() {
  const runs = await listAutomationRuns();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold text-white">Automation log</h1>
        <p className="max-w-2xl text-sm text-slate-400">
          Full history of the agent orchestration runs, including uploads, failures, and manual
          triggers.
        </p>
      </header>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="grid gap-4 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid-cols-5">
          <span>Job</span>
          <span>Run id</span>
          <span>Started</span>
          <span>Status</span>
          <span>Notes</span>
        </div>
        <div className="mt-4 divide-y divide-slate-800/50">
          {runs.length === 0 && (
            <p className="py-10 text-sm text-slate-400">No runs yet. Schedule or trigger a job.</p>
          )}

          {runs.map(({ run, job }) => (
            <div key={run.id} className="grid gap-4 py-4 text-sm text-slate-300 md:grid-cols-5">
              <div className="space-y-1">
                {job ? (
                  <Link
                    href={`/studio/${run.jobId}`}
                    className="font-semibold text-white transition hover:text-purple-200"
                  >
                    {job.title}
                  </Link>
                ) : (
                  <span className="font-semibold text-white/70">Deleted job</span>
                )}
                {job?.status && (
                  <StatusBadge status={job.status as VideoJobStatus} className="mt-1" />
                )}
              </div>
              <code className="break-all text-xs text-slate-500">{run.id}</code>
              <div>
                <p className="font-medium text-slate-200">
                  {run.startedAt ? formatDistanceToNow(run.startedAt, { addSuffix: true }) : "—"}
                </p>
                <p className="text-xs text-slate-500">{run.startedAt?.toLocaleString()}</p>
              </div>
              <div>
                <span className="capitalize">{run.status}</span>
                {run.finishedAt && (
                  <p className="text-xs text-slate-500">
                    Finished {formatDistanceToNow(run.finishedAt, { addSuffix: true })}
                  </p>
                )}
              </div>
              <div className="space-y-1 text-xs text-slate-400">
                {run.error && <p className="text-rose-400">{run.error}</p>}
                {run.output && (
                  <details className="rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                    <summary className="cursor-pointer text-slate-300">View output</summary>
                    <pre className="mt-2 max-h-48 overflow-auto text-[10px] text-slate-500">
                      {run.output}
                    </pre>
                  </details>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
