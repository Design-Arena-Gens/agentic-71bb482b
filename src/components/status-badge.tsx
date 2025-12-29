import type { VideoJobStatus } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

const statusStyles: Record<VideoJobStatus, string> = {
  draft: "bg-slate-900 text-slate-200 border border-slate-700",
  generating: "bg-indigo-900/40 text-indigo-300 border border-indigo-700/40",
  ready: "bg-emerald-900/40 text-emerald-300 border border-emerald-700/40",
  scheduled: "bg-amber-900/40 text-amber-300 border border-amber-700/40",
  uploading: "bg-blue-900/40 text-blue-300 border border-blue-700/30",
  uploaded: "bg-emerald-900/60 text-emerald-200 border border-emerald-700/60",
  failed: "bg-rose-900/40 text-rose-300 border border-rose-700/40",
};

const statusCopy: Record<VideoJobStatus, string> = {
  draft: "Draft",
  generating: "Generating",
  ready: "Ready",
  scheduled: "Scheduled",
  uploading: "Uploading",
  uploaded: "Uploaded",
  failed: "Failed",
};

interface StatusBadgeProps {
  status: VideoJobStatus;
  className?: string;
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide",
        statusStyles[status],
        className,
      )}
    >
      {statusCopy[status]}
    </span>
  );
};

