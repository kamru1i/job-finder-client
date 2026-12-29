import { JOB_CATEGORIES } from "@/lib/jobUtils";
import { Search, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import bannerImage from "../../../assets/banner/job-finder-banner2.png";

const Banner = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const navigate = useNavigate();

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    const qs = params.toString();
    navigate(`/allJobs${qs ? `?${qs}` : ""}`);
  };

  return (
    <section className="pt-10 pb-12 md:pt-16 lg:min-h-[calc(100vh-88px)] px-6 md:px-10 gap-10 md:gap-6 w-full flex items-center flex-col-reverse md:flex-row">
      <div className="w-full">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#65e7a1]/25 text-[#2f8557] dark:text-[#65e7a1] px-3.5 py-1 text-xs font-bold mb-5">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          AI-Powered Job Matching &amp; Career Portal
        </span>

        <h1 className="font-extrabold text-3xl md:text-5xl lg:text-6xl leading-tight text-foreground">
          Find Your <span className="text-[#4CAF7A]">Dream Job</span> Today!
        </h1>

        <p className="font-medium text-base md:text-lg w-full md:w-11/12 leading-relaxed my-5 text-muted-foreground">
          Explore curated opportunities across top industries. Check your resume
          match score with AI, generate tailored cover letters, and track your
          application status in real time.
        </p>

        <form
          onSubmit={handleQuickSearch}
          className="rounded-2xl border border-border bg-card p-3 shadow-xl flex flex-col sm:flex-row gap-2.5 max-w-2xl mb-6"
        >
          <div className="relative flex-1">
            <Search
              className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Role, skill, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search jobs by keyword"
              className="w-full rounded-lg border border-input bg-background pl-9 pr-3 py-2.5 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4CAF7A]"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Select job category"
            className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground sm:w-48 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4CAF7A]"
          >
            <option value="">All Categories</option>
            {JOB_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-bold px-5 py-2.5 text-sm transition-colors shrink-0"
          >
            Search Jobs
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link
            to="/allJobs"
            className="font-bold text-[#2f8557] dark:text-[#65e7a1] hover:underline"
          >
            Browse All Openings →
          </Link>
          <Link
            to="/auth"
            className="font-semibold text-muted-foreground hover:text-foreground"
          >
            Try Demo Recruiter / Candidate
          </Link>
        </div>
      </div>

      <img
        className="w-72 md:w-2/5 lg:w-[46%] h-72 md:h-[380px] lg:h-[500px] object-cover bg-[#54c388] rounded-full shrink-0 shadow-2xl"
        src={bannerImage}
        alt="Job seeker exploring career opportunities"
      />
    </section>
  );
};

export default Banner;
