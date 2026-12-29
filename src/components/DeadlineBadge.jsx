import { getDeadlineInfo } from "@/lib/jobUtils";
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";

const DeadlineBadge = ({ deadline, status = "open", className = "" }) => {
  if (status === "draft") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200 ${className}`}
      >
        Draft
      </span>
    );
  }

  if (status === "closed") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300 ${className}`}
      >
        Closed
      </span>
    );
  }

  const info = getDeadlineInfo(deadline);

  if (info.isExpired) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 ${className}`}
      >
        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
        {info.label}
      </span>
    );
  }

  if (info.isClosingSoon) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 ${className}`}
      >
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        {info.label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 ${className}`}
    >
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      {info.label}
    </span>
  );
};

export default DeadlineBadge;
