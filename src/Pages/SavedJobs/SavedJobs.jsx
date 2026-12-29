import { useAuth } from "@/context/AuthContext";
import { useSavedJobs } from "@/context/SavedJobsContext";
import { fetchAllJobs } from "@/lib/api";
import { usePageSeo } from "@/lib/seo";
import { Bookmark } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import JobCard from "../Shared/JobCard/JobCard";

const SavedJobs = () => {
  usePageSeo({
    title: "Saved Jobs",
    description: "View and manage your bookmarked jobs on Job Finder.",
  });

  const { isAuthenticated } = useAuth();
  const { savedIds, savedJobsData } = useSavedJobs();
  const [guestJobs, setGuestJobs] = useState([]);
  const [loading, setLoading] = useState(!isAuthenticated && savedIds.length > 0);

  useEffect(() => {
    if (isAuthenticated || savedIds.length === 0) {
      return;
    }

    const controller = new AbortController();
    fetchAllJobs(undefined, controller.signal)
      .then((all) => {
        const list = Array.isArray(all) ? all : [];
        setGuestJobs(list.filter((job) => savedIds.includes(String(job._id))));
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setLoading(false);
      });

    return () => controller.abort();
  }, [isAuthenticated, savedIds]);

  const jobs = isAuthenticated
    ? savedJobsData
    : guestJobs.filter((job) => savedIds.includes(String(job._id)));

  return (
    <div className="mb-20">
      <div className="p-10 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 flex items-center justify-center mb-12 flex-col">
        <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white inline-flex items-center gap-2">
          <Bookmark className="h-8 w-8" aria-hidden="true" />
          Saved Jobs
        </h1>
        <p className="mt-3 text-center text-gray-800 dark:text-emerald-100">
          {isAuthenticated
            ? "Synced with your Job Finder account across devices."
            : "Saved in this browser. Sign in to sync bookmarks across devices."}
        </p>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-border bg-card px-6">
            <h2 className="text-2xl font-bold mb-2">No Saved Jobs Yet</h2>
            <p className="text-muted-foreground mb-6">
              Tap the bookmark icon on any job card to save it for later.
            </p>
            <Link
              to="/allJobs"
              className="inline-flex items-center justify-center rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-6 py-3"
            >
              Explore Jobs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <JobCard key={job._id} allJob={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedJobs;
