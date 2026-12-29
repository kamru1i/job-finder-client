import JobFilters from "@/components/JobFilters";
import { fetchAllJobs } from "@/lib/api";
import { usePageSeo } from "@/lib/seo";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import JobCard from "../Shared/JobCard/JobCard";

const PAGE_SIZE = 9;

const AllJobs = () => {
  usePageSeo({
    title: "All Jobs",
    description: "Search, filter, and browse all open positions on Job Finder.",
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [reloadKey, setReloadKey] = useState(0);
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");

  const filters = {
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    jobType: searchParams.get("jobType") || "",
    workMode: searchParams.get("workMode") || "",
    minSalary: searchParams.get("minSalary") || "",
    maxSalary: searchParams.get("maxSalary") || "",
    sort: searchParams.get("sort") || "newest",
  };
  const page = Math.max(1, Number.parseInt(searchParams.get("page"), 10) || 1);

  const [state, setState] = useState({
    jobs: [],
    pagination: { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 },
    loading: true,
    error: null,
  });

  // Debounce keyword search into URL params
  useEffect(() => {
    const timer = setTimeout(() => {
      const current = searchParams.get("search") || "";
      if (searchInput !== current) {
        const next = new URLSearchParams(searchParams);
        if (searchInput.trim()) next.set("search", searchInput.trim());
        else next.delete("search");
        next.set("page", "1");
        setSearchParams(next, { replace: true });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, searchParams, setSearchParams]);

  const paramsSignature = searchParams.toString();

  useEffect(() => {
    const controller = new AbortController();
    const sp = new URLSearchParams(paramsSignature);

    fetchAllJobs(
      {
        search: sp.get("search") || "",
        category: sp.get("category") || "",
        jobType: sp.get("jobType") || "",
        workMode: sp.get("workMode") || "",
        minSalary: sp.get("minSalary") || "",
        maxSalary: sp.get("maxSalary") || "",
        sort: sp.get("sort") || "newest",
        page: Math.max(1, Number.parseInt(sp.get("page"), 10) || 1),
        limit: PAGE_SIZE,
      },
      controller.signal
    )
      .then((data) => {
        if (Array.isArray(data)) {
          setState({
            jobs: data,
            pagination: { page: 1, limit: PAGE_SIZE, total: data.length, totalPages: 1 },
            loading: false,
            error: null,
          });
        } else {
          setState({
            jobs: Array.isArray(data?.jobs) ? data.jobs : [],
            pagination: data?.pagination || {
              page: 1,
              limit: PAGE_SIZE,
              total: 0,
              totalPages: 1,
            },
            loading: false,
            error: null,
          });
        }
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error.message || "Failed to load jobs.",
        }));
      });

    return () => controller.abort();
  }, [paramsSignature, reloadKey]);

  const handleFilterChange = (key, value) => {
    if (key === "search") {
      setSearchInput(value);
      return;
    }
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set("page", "1");
    setSearchParams(next);
  };

  const handleReset = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const goToPage = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(nextPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRetry = () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="mb-20">
      <div className="p-10 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 flex items-center justify-center mb-12 flex-col">
        <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white">
          All Jobs
        </h1>
        <p className="mt-3 w-full sm:w-2/3 md:w-1/2 lg:w-2/5 text-center text-base md:text-lg text-gray-800 dark:text-emerald-100">
          Filter by category, work mode, salary, or keywords to find your next
          career move.
        </p>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10">
        <JobFilters
          filters={{ ...filters, search: searchInput }}
          onChange={handleFilterChange}
          onReset={handleReset}
          totalCount={state.loading ? undefined : state.pagination.total}
        />

        {state.loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
          <div className="py-12 text-center">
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

        {!state.loading && !state.error && state.jobs.length === 0 && (
          <div className="py-16 text-center rounded-2xl border border-border bg-card px-6">
            <h2 className="text-2xl font-bold mb-2">No Matching Jobs Found</h2>
            <p className="text-muted-foreground mb-6">
              Try broadening your search keywords or clearing a few filters.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-6 py-2.5"
            >
              Reset Filters
            </button>
          </div>
        )}

        {!state.loading && !state.error && state.jobs.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {state.jobs.map((job) => (
                <JobCard key={job._id} allJob={job} />
              ))}
            </div>

            {state.pagination.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2 flex-wrap">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-semibold disabled:opacity-40 hover:bg-muted"
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </button>
                {Array.from(
                  { length: state.pagination.totalPages },
                  (_, i) => i + 1
                ).map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => goToPage(num)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-bold transition-colors ${
                      num === page
                        ? "bg-[#4CAF7A] text-white"
                        : "border border-border bg-card hover:bg-muted"
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page >= state.pagination.totalPages}
                  onClick={() => goToPage(page + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-semibold disabled:opacity-40 hover:bg-muted"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AllJobs;
