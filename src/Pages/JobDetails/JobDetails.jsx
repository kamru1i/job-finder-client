import AiResumeMatcher from "@/components/AiResumeMatcher";
import DeadlineBadge from "@/components/DeadlineBadge";
import { useSavedJobs } from "@/context/SavedJobsContext";
import { incrementJobView } from "@/lib/api";
import {
  copyJobShareLink,
  getDeadlineInfo,
  slugifyCompany,
} from "@/lib/jobUtils";
import { usePageSeo } from "@/lib/seo";
import {
  Bookmark,
  Building2,
  Calendar,
  Eye,
  MapPin,
  Share2,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo } from "react";
import { Link, useLoaderData } from "react-router-dom";
import Swal from "sweetalert2";

const JobDetails = () => {
  const job = useLoaderData();
  const { isSaved, toggleSave } = useSavedJobs();

  useEffect(() => {
    if (job?._id) {
      incrementJobView(job._id);
    }
  }, [job?._id]);

  const jsonLd = useMemo(() => {
    if (!job) return null;
    return {
      "@context": "https://schema.org/",
      "@type": "JobPosting",
      title: job.jobTitle,
      description: job.jobDescription,
      datePosted: job.createdAt
        ? String(job.createdAt).slice(0, 10)
        : undefined,
      validThrough: job.deadline || undefined,
      employmentType: job.jobType,
      hiringOrganization: {
        "@type": "Organization",
        name: job.companyName,
      },
      jobLocationType: job.workMode === "Remote" ? "TELECOMMUTE" : undefined,
      jobLocation: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          addressLocality: job.jobLocation,
        },
      },
      baseSalary: job.salaryMin
        ? {
            "@type": "MonetaryAmount",
            currency: "USD",
            value: {
              "@type": "QuantitativeValue",
              minValue: job.salaryMin,
              maxValue: job.salaryMax || job.salaryMin,
              unitText: "YEAR",
            },
          }
        : undefined,
    };
  }, [job]);

  usePageSeo({
    title: job ? `${job.jobTitle} at ${job.companyName}` : "Job Not Found",
    description: job?.jobDescription?.slice(0, 155),
    ogType: "article",
    jsonLd,
  });

  if (!job) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-6 py-20">
        <div className="max-w-lg w-full text-center rounded-2xl border border-[#4CAF7A] border-b-8 px-8 py-12 shadow-xl bg-card">
          <h1 className="text-3xl font-extrabold mb-3">Job Not Found</h1>
          <p className="text-muted-foreground mb-8">
            This job posting may have been removed or the link is invalid.
          </p>
          <Link
            to="/allJobs"
            className="inline-flex items-center justify-center rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-6 py-3"
          >
            Browse All Jobs
          </Link>
        </div>
      </div>
    );
  }

  const {
    _id,
    jobTitle,
    companyName,
    companySlug,
    jobType,
    workMode,
    jobLocation,
    jobCategory,
    jobDescription,
    responsibilities,
    requirements,
    salary,
    deadline,
    status = "open",
    views = 0,
    applicationCount = 0,
  } = job;

  const deadlineInfo = getDeadlineInfo(deadline);
  const cannotApply =
    status === "closed" || status === "draft" || deadlineInfo.isExpired;
  const saved = isSaved(_id);

  const handleSave = async () => {
    const nowSaved = await toggleSave(_id);
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: nowSaved ? "Saved to bookmarks" : "Removed from saved jobs",
      showConfirmButton: false,
      timer: 1400,
    });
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
    <div className="mb-20">
      <div className="p-10 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 flex items-center justify-center mb-12 flex-col">
        <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white">
          {jobTitle}
        </h1>
        <p className="mt-3 text-center text-gray-800 dark:text-emerald-100">
          {companyName} • {jobCategory}
        </p>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <article className="lg:col-span-2 text-left rounded-2xl px-6 sm:px-8 py-9 border border-border border-b-8 border-b-[#4CAF7A] shadow-xl bg-card">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <DeadlineBadge deadline={deadline} status={status} />
              <span className="border rounded-md border-[#4CAF7A] text-[#2f8557] dark:text-[#65e7a1] font-bold text-xs py-1 px-3">
                {jobType}
              </span>
              {workMode && (
                <span className="rounded-md bg-muted text-foreground font-semibold text-xs py-1 px-3">
                  {workMode}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSave}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  saved
                    ? "border-[#4CAF7A] bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1]"
                    : "border-border hover:bg-muted"
                }`}
              >
                <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                {saved ? "Saved" : "Save"}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
            </div>
          </div>

          <h2 className="font-extrabold text-2xl sm:text-3xl mb-1">
            {jobTitle}
          </h2>
          <Link
            to={`/companies/${companySlug || slugifyCompany(companyName)}`}
            className="inline-flex items-center gap-1.5 font-semibold text-[#2f8557] dark:text-[#65e7a1] hover:underline mb-5"
          >
            <Building2 className="h-4 w-4" />
            {companyName}
          </Link>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-muted/50 text-sm mb-8">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#4CAF7A]" />
              <span><b>Location:</b> {jobLocation}</span>
            </p>
            <p className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#4CAF7A]" />
              <span><b>Salary:</b> {salary}</span>
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#4CAF7A]" />
              <span><b>Deadline:</b> {deadline}</span>
            </p>
            <p className="flex items-center gap-4 text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-4 w-4" /> {views} views
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-4 w-4" /> {applicationCount} applied
              </span>
            </p>
          </div>

          <div className="space-y-8">
            <section>
              <h3 className="text-xl font-bold mb-3">Job Description</h3>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                {jobDescription}
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold mb-3">Job Responsibilities</h3>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                {responsibilities}
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold mb-3">Requirements</h3>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                {requirements}
              </p>
            </section>
          </div>

          <div className="mt-10 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
            {cannotApply ? (
              <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-300 font-semibold">
                {status === "closed"
                  ? "This role is closed and no longer accepting applications."
                  : deadlineInfo.isExpired
                    ? "The application deadline for this role has passed."
                    : "This draft listing is not open for applications."}
              </div>
            ) : (
              <Link
                to={`/applyNow/${_id}`}
                className="inline-flex items-center justify-center font-bold text-lg text-white bg-[#4CAF7A] hover:bg-[#54c388] py-3 px-8 rounded-lg shadow-lg transition-transform hover:scale-105"
              >
                Apply Now
              </Link>
            )}
            <Link
              to={`/category/${encodeURIComponent(jobCategory)}`}
              className="text-sm font-semibold text-muted-foreground hover:text-[#4CAF7A]"
            >
              More in {jobCategory} →
            </Link>
          </div>
        </article>

        <aside className="space-y-6">
          <AiResumeMatcher jobId={_id} jobTitle={jobTitle} />
        </aside>
      </div>
    </div>
  );
};

export default JobDetails;
