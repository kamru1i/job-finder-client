import { fetchCompanies } from "@/lib/api";
import { usePageSeo } from "@/lib/seo";
import { Building2, Eye, MapPin, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const Companies = () => {
  usePageSeo({
    title: "Hiring Companies",
    description: "Explore active companies hiring across industries on Job Finder.",
  });

  const [query, setQuery] = useState("");
  const [state, setState] = useState({ items: [], loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    fetchCompanies(controller.signal)
      .then((data) => {
        setState({
          items: Array.isArray(data) ? data : [],
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setState({
          items: [],
          loading: false,
          error: err.message || "Failed to load companies.",
        });
      });
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return state.items;
    return state.items.filter(
      (c) =>
        c.companyName.toLowerCase().includes(q) ||
        c.categories?.some((cat) => cat.toLowerCase().includes(q)) ||
        c.locations?.some((loc) => loc.toLowerCase().includes(q))
    );
  }, [query, state.items]);

  return (
    <div className="mb-20">
      <div className="p-10 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 flex items-center justify-center mb-12 flex-col">
        <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white inline-flex items-center gap-2">
          <Building2 className="h-8 w-8" />
          Hiring Companies
        </h1>
        <p className="mt-3 text-center text-gray-800 dark:text-emerald-100 max-w-xl">
          Discover employers actively hiring on Job Finder and view all of their
          open roles in one place.
        </p>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10">
        <div className="relative max-w-md mb-8">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search companies, industries, or locations..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search companies"
            className="w-full rounded-lg border border-input bg-card pl-9 pr-3 py-2.5 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4CAF7A]"
          />
        </div>

        {state.loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-44 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        )}

        {!state.loading && state.error && (
          <p className="text-center text-red-600 dark:text-red-400">{state.error}</p>
        )}

        {!state.loading && !state.error && filtered.length === 0 && (
          <p className="text-center text-muted-foreground py-12">
            No matching companies found.
          </p>
        )}

        {!state.loading && !state.error && filtered.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((company) => (
              <Link
                key={company.slug}
                to={`/companies/${company.slug}`}
                className="group rounded-xl border border-border border-b-4 border-b-[#4CAF7A] bg-card p-6 shadow-md transition-transform hover:-translate-y-0.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="h-12 w-12 rounded-xl bg-[#65e7a1]/30 text-[#2f8557] dark:text-[#65e7a1] flex items-center justify-center font-extrabold text-lg">
                      {company.companyName.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="rounded-full bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1] px-2.5 py-0.5 text-xs font-bold">
                      {company.openPositions} open
                    </span>
                  </div>
                  <h2 className="font-bold text-xl group-hover:text-[#4CAF7A] transition-colors mb-2">
                    {company.companyName}
                  </h2>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
                    <MapPin className="h-3.5 w-3.5 text-[#4CAF7A]" />
                    <span className="truncate">
                      {company.locations?.slice(0, 2).join(" • ")}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {company.categories?.slice(0, 3).map((cat) => (
                      <span
                        key={cat}
                        className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground/80"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-semibold text-[#2f8557] dark:text-[#65e7a1]">
                    View Profile →
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" />
                    {company.totalViews} views
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Companies;
