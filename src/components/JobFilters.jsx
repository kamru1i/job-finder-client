import { JOB_CATEGORIES, JOB_TYPES, WORK_MODES } from "@/lib/jobUtils";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";

const JobFilters = ({ filters, onChange, onReset, totalCount }) => {
  const activeChips = [];
  if (filters.search) activeChips.push({ key: "search", label: `"${filters.search}"` });
  if (filters.category) activeChips.push({ key: "category", label: filters.category });
  if (filters.jobType) activeChips.push({ key: "jobType", label: filters.jobType });
  if (filters.workMode) activeChips.push({ key: "workMode", label: filters.workMode });
  if (filters.minSalary) activeChips.push({ key: "minSalary", label: `Min $${Number(filters.minSalary).toLocaleString()}` });
  if (filters.maxSalary) activeChips.push({ key: "maxSalary", label: `Max $${Number(filters.maxSalary).toLocaleString()}` });

  const inputCls =
    "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4CAF7A]";

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-md mb-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex items-center gap-2 font-bold text-foreground">
          <SlidersHorizontal className="h-4 w-4 text-[#4CAF7A]" aria-hidden="true" />
          <span>Search &amp; Filter Jobs</span>
          {typeof totalCount === "number" && (
            <span className="text-xs font-semibold rounded-full bg-[#65e7a1]/25 text-[#2f8557] dark:text-[#65e7a1] px-2.5 py-0.5">
              {totalCount} found
            </span>
          )}
        </div>

        {activeChips.length > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear all filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search
            className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Search jobs"
            placeholder="Job title, company, or location..."
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            className={`${inputCls} pl-9`}
          />
        </div>

        <select
          aria-label="Filter by category"
          value={filters.category}
          onChange={(e) => onChange("category", e.target.value)}
          className={inputCls}
        >
          <option value="">All Categories</option>
          {JOB_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by job type"
          value={filters.jobType}
          onChange={(e) => onChange("jobType", e.target.value)}
          className={inputCls}
        >
          <option value="">All Job Types</option>
          {JOB_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by work mode"
          value={filters.workMode}
          onChange={(e) => onChange("workMode", e.target.value)}
          className={inputCls}
        >
          <option value="">Any Work Mode</option>
          {WORK_MODES.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort jobs"
          value={filters.sort}
          onChange={(e) => onChange("sort", e.target.value)}
          className={inputCls}
        >
          <option value="newest">Sort: Newest</option>
          <option value="deadline">Sort: Closing Soon</option>
          <option value="salary_desc">Sort: Salary High → Low</option>
          <option value="salary_asc">Sort: Salary Low → High</option>
          <option value="popular">Sort: Most Viewed</option>
        </select>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
        <input
          type="number"
          min="0"
          step="5000"
          aria-label="Minimum annual salary"
          placeholder="Min Salary ($/yr)"
          value={filters.minSalary}
          onChange={(e) => onChange("minSalary", e.target.value)}
          className={inputCls}
        />
        <input
          type="number"
          min="0"
          step="5000"
          aria-label="Maximum annual salary"
          placeholder="Max Salary ($/yr)"
          value={filters.maxSalary}
          onChange={(e) => onChange("maxSalary", e.target.value)}
          className={inputCls}
        />
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => onChange(chip.key, "")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1] px-3 py-1 text-xs font-semibold hover:bg-[#4CAF7A]/25"
            >
              <span>{chip.label}</span>
              <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobFilters;
