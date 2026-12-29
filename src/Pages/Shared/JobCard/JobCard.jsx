import DeadlineBadge from "@/components/DeadlineBadge";
import { useSavedJobs } from "@/context/SavedJobsContext";
import { copyJobShareLink, slugifyCompany } from "@/lib/jobUtils";
import { Bookmark, Eye, MapPin, Share2, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";

const JobCard = ({ allJob }) => {
  const {
    _id,
    jobTitle,
    companyName,
    jobType,
    workMode,
    jobLocation,
    salary,
    deadline,
    status = "open",
    views = 0,
    featuredJob,
  } = allJob;

  const { isSaved, toggleSave } = useSavedJobs();
  const saved = isSaved(_id);

  const handleToggleSave = async () => {
    try {
      const nowSaved = await toggleSave(_id);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: nowSaved ? "Saved to bookmarks" : "Removed from saved jobs",
        showConfirmButton: false,
        timer: 1400,
      });
    } catch (err) {
      Swal.fire("Error", err.message || "Could not update saved jobs.", "error");
    }
  };

  const handleShare = async () => {
    const ok = await copyJobShareLink(_id);
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: ok ? "success" : "warning",
      title: ok ? "Job link copied!" : "Could not copy link",
      showConfirmButton: false,
      timer: 1400,
    });
  };

  return (
    <article className="flex flex-col justify-between text-left rounded-xl rounded-b-2xl p-6 h-full border border-border border-b-8 border-r-2 border-b-[#4CAF7A] border-r-[#4CAF7A] shadow-lg bg-card transition-transform hover:-translate-y-0.5">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <DeadlineBadge deadline={deadline} status={status} />
            {featuredJob && (
              <span className="rounded-full bg-[#65e7a1]/30 text-[#2f8557] dark:text-[#65e7a1] px-2.5 py-0.5 text-xs font-bold">
                Featured
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleSave}
              aria-label={saved ? "Remove job from saved" : "Save job"}
              className={`rounded-lg p-1.5 border transition-colors ${
                saved
                  ? "border-[#4CAF7A] bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1]"
                  : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share job link"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <Link
          to={`/jobDetails/${_id}`}
          className="hover:text-[#4CAF7A] transition-colors"
        >
          <h3 className="font-bold text-xl mb-1 text-card-foreground leading-snug">
            {jobTitle}
          </h3>
        </Link>

        <Link
          to={`/companies/${slugifyCompany(companyName)}`}
          className="font-semibold text-sm text-muted-foreground hover:text-[#4CAF7A] transition-colors"
        >
          {companyName}
        </Link>

        <div className="flex flex-wrap gap-2 my-4">
          <span className="inline-block border rounded-md border-[#4CAF7A] text-[#2f8557] dark:text-[#65e7a1] font-bold text-xs py-1 px-3">
            {jobType}
          </span>
          {workMode && (
            <span className="inline-block rounded-md bg-muted text-foreground/80 font-semibold text-xs py-1 px-3">
              {workMode}
            </span>
          )}
        </div>

        <div className="space-y-1.5 mb-6 text-muted-foreground text-sm">
          <p className="flex gap-2 items-center">
            <MapPin className="h-4 w-4 shrink-0 text-[#4CAF7A]" aria-hidden="true" />
            <span className="truncate">{jobLocation}</span>
          </p>
          <p className="flex gap-2 items-center break-words">
            <Wallet className="h-4 w-4 shrink-0 text-[#4CAF7A]" aria-hidden="true" />
            <span>{salary}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2 border-t border-border/60">
        <Link
          to={`/jobDetails/${_id}`}
          className="inline-flex items-center justify-center font-bold text-sm text-white bg-[#4CAF7A] hover:bg-[#54c388] py-2 px-4 rounded-lg shadow-sm transition-colors"
        >
          View Details
        </Link>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          {views}
        </span>
      </div>
    </article>
  );
};

export default JobCard;
