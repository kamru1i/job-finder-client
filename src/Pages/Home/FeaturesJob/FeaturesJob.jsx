import { fetchAllJobs } from "@/lib/api";
import JobCard from "@/Pages/Shared/JobCard/JobCard";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const FeaturesJob = () => {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    items: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchAllJobs({ featured: true, page: 1, limit: 6 }, controller.signal)
      .then((data) => {
        const list = Array.isArray(data)
          ? data.filter((job) => job.featuredJob === true).slice(0, 6)
          : Array.isArray(data?.jobs)
            ? data.jobs
            : [];
        setState({ items: list, loading: false, error: null });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState({
          items: [],
          loading: false,
          error: error.message || "Failed to load featured jobs.",
        });
      });

    return () => controller.abort();
  }, [reloadKey]);

  const handleRetry = () => {
    setState({ items: [], loading: true, error: null });
    setReloadKey((prev) => prev + 1);
  };

  return (
    <section className="my-20">
      <h2 className="text-4xl md:text-5xl font-bold text-center text-foreground">
        Featured Jobs
      </h2>
      <p className="text-base md:text-lg mt-4 text-center px-6 md:px-0 w-full md:w-3/6 lg:w-2/5 mx-auto text-muted-foreground">
        Discover top featured roles handpicked to match your career aspirations
        and skills.
      </p>

      {state.loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-10 md:mt-14 px-6 md:px-10">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 rounded-xl bg-muted animate-pulse"
              aria-hidden="true"
            />
          ))}
        </div>
      )}

      {!state.loading && state.error && (
        <div className="mt-12 text-center px-6">
          <p className="text-red-600 dark:text-red-400 font-medium mb-4">
            {state.error}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-5 py-2.5"
          >
            Try Again
          </button>
        </div>
      )}

      {!state.loading && !state.error && state.items.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-10 md:mt-14 px-6 md:px-10">
            {state.items.map((featureJob) => (
              <JobCard key={featureJob._id} allJob={featureJob} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/allJobs"
              className="inline-flex items-center justify-center rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-bold px-7 py-3 shadow-lg transition-transform hover:scale-105"
            >
              See All Jobs
            </Link>
          </div>
        </>
      )}
    </section>
  );
};

export default FeaturesJob;
