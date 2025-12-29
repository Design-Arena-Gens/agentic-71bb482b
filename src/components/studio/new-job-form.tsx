"use client";

import { useFormState, useFormStatus } from "react-dom";
import { CalendarDays, Loader2 } from "lucide-react";
import { createVideoJobAction } from "@/app/studio/actions";
import { cn } from "@/lib/utils";

const initialState = {
  ok: true,
  errors: {} as Record<string, string[]>,
};

const SubmitButton = () => {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-purple-500/60 bg-purple-500/20 px-4 py-2 text-sm font-semibold text-purple-100 transition hover:border-purple-400 hover:bg-purple-500/30 disabled:cursor-not-allowed disabled:opacity-60",
      )}
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      Generate Viral Script
    </button>
  );
};

export const NewJobForm = () => {
  const [state, formAction] = useFormState(createVideoJobAction, initialState);

  const errorFor = (field: string) => {
    return state?.errors?.[field]?.[0];
  };

  return (
    <form action={formAction} className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/40 p-6">
      <header className="space-y-1">
        <h3 className="text-lg font-semibold text-white">Spin up a cat storyline</h3>
        <p className="text-xs text-slate-400">
          Describe the viral moment and let the agent craft the script, storyboard, and metadata.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="text-slate-300">Story idea</span>
          <input
            name="theme"
            placeholder="e.g. Kitten outsmarts robot vacuum"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
            required
          />
          {errorFor("theme") && <p className="text-xs text-rose-400">{errorFor("theme")}</p>}
        </label>

        <label className="space-y-2 text-sm">
          <span className="text-slate-300">Hook (optional)</span>
          <input
            name="hook"
            placeholder="Unbelievable twist, secret talent, etc."
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="space-y-2 text-sm">
          <span className="text-slate-300">Duration target (seconds)</span>
          <input
            name="duration"
            type="number"
            min={15}
            max={180}
            defaultValue={60}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
        </label>

        <label className="space-y-2 text-sm md:col-span-2">
          <span className="text-slate-300">Keywords (comma separated)</span>
          <input
            name="keywords"
            placeholder="cat tricks, whisker wednesday, feline"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="text-slate-300 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-slate-500" />
            Schedule upload (optional)
          </span>
          <input
            name="scheduledFor"
            type="datetime-local"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
        </label>

        <label className="space-y-2 text-sm">
          <span className="text-slate-300">Timezone</span>
          <input
            name="timezone"
            placeholder="UTC"
            defaultValue="UTC"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
        </label>
      </div>

      <div className="flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
};

