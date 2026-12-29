export const JOB_CATEGORIES = [
  "Software Development",
  "Marketing & Sales",
  "Healthcare & Nursing",
  "Engineering",
  "Human Resources",
  "Finance & Accounting",
  "Education & Training",
  "Customer Service",
  "Retail & Sales",
  "Creative & Design",
];

export const JOB_TYPES = ["Full Time", "Part Time", "Contractual", "Internship"];
export const WORK_MODES = ["Remote", "Hybrid", "On-site"];
export const APPLICATION_STATUSES = [
  "Pending",
  "Shortlisted",
  "Interview",
  "Hired",
  "Rejected",
];

export function slugifyCompany(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getDeadlineInfo(deadline, nowDate = new Date()) {
  if (!deadline || typeof deadline !== "string") {
    return {
      isExpired: false,
      isClosingSoon: false,
      daysRemaining: null,
      label: "Open",
    };
  }

  const parsed = new Date(`${deadline.slice(0, 10)}T23:59:59.999Z`);
  if (Number.isNaN(parsed.getTime())) {
    return {
      isExpired: false,
      isClosingSoon: false,
      daysRemaining: null,
      label: "Open",
    };
  }

  const todayStart = new Date(
    Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate())
  );
  const deadlineDay = new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
  const daysRemaining = Math.round(
    (deadlineDay.getTime() - todayStart.getTime()) / 86400000
  );

  if (daysRemaining < 0) {
    return {
      isExpired: true,
      isClosingSoon: false,
      daysRemaining,
      label: "Expired",
    };
  }
  if (daysRemaining === 0) {
    return {
      isExpired: false,
      isClosingSoon: true,
      daysRemaining: 0,
      label: "Closes Today",
    };
  }
  if (daysRemaining <= 7) {
    return {
      isExpired: false,
      isClosingSoon: true,
      daysRemaining,
      label: `Closing Soon (${daysRemaining}d left)`,
    };
  }
  return {
    isExpired: false,
    isClosingSoon: false,
    daysRemaining,
    label: "Open",
  };
}

export async function copyJobShareLink(jobId) {
  const url = `${window.location.origin}/jobDetails/${encodeURIComponent(jobId)}`;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    // Fallback below
  }
  const textarea = document.createElement("textarea");
  textarea.value = url;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);
  return copied;
}

export function formatShortDate(dateValue) {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getStatusBadgeClasses(status) {
  switch (status) {
    case "Shortlisted":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300";
    case "Interview":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300";
    case "Hired":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300";
    case "Rejected":
      return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
    default:
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
  }
}
