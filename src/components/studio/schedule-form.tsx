"use client";

import { useFormState, useFormStatus } from "react-dom";
import { updateJobSchedulingAction, triggerAssetGenerationAction } from "@/app/studio/actions";
import { Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScheduleFormProps {
  jobId: string;
  scheduledFor?: Date | null;
  publishAt?: Date | null;
  timezone?: string | null;
}

const formatInputDate = (date?: Date | null) => {
  if (!date) return "";
  const offset = date.getTimezoneOffset();
  const corrected = new Date(date.getTime() - offset * 60 * 1000);
  return corrected.toISOString().slice(0, 16);
};

const SubmitButton = ({ label }: { label: string }) => {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-full border border-emerald-500/60 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-100 transition hover:border-emerald-400 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {label}
    </button>
  );
};

export const ScheduleForm = ({ jobId, scheduledFor, publishAt, timezone }: ScheduleFormProps) => {
  const [state, formAction] = useFormState(updateJobSchedulingAction, {
    ok: true,
    errors: {} as Record<string, string[]>,
  });

  type ScheduleErrorField = "jobId" | "scheduledFor" | "publishAt" | "timezone";

  const errorFor = (field: ScheduleErrorField) => state.errors?.[field]?.[0];

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
      <input type="hidden" name="jobId" value={jobId} />
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-xs font-medium text-slate-300">
          Scheduled run time
          <input
            type="datetime-local"
            name="scheduledFor"
            defaultValue={formatInputDate(scheduledFor ?? null)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
          {errorFor("scheduledFor") && (
            <p className="text-xs text-rose-400">{errorFor("scheduledFor")}</p>
          )}
        </label>
        <label className="space-y-2 text-xs font-medium text-slate-300">
          Publish to YouTube at
          <input
            type="datetime-local"
            name="publishAt"
            defaultValue={formatInputDate(publishAt ?? null)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
        </label>
      </div>
      <label className="space-y-2 text-xs font-medium text-slate-300">
        Timezone
        <input
          name="timezone"
          defaultValue={timezone ?? "UTC"}
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
        />
      </label>
      <div className="flex items-center justify-between">
        <p className={cn("text-xs text-slate-500", !state.ok && "text-rose-400")}>
          {!state.ok ? "Failed to update schedule." : "Save a schedule to let the agent auto-upload."}
        </p>
        <SubmitButton label="Save schedule" />
      </div>
    </form>
  );
};

export const GenerateAssetsButton = ({ jobId }: { jobId: string }) => {
  const [state, formAction] = useFormState(triggerAssetGenerationAction, {
    ok: true,
    errors: {} as Record<string, string[]>,
  });
  const error = state?.errors?.jobId?.[0];

  const Submit = () => {
    const { pending } = useFormStatus();
    return (
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-full border border-purple-500/60 bg-purple-500/20 px-4 py-2 text-xs font-semibold text-purple-100 transition hover:border-purple-400 hover:bg-purple-500/30 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Generate media assets
      </button>
    );
  };

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="jobId" value={jobId} />
      <Submit />
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </form>
  );
};
