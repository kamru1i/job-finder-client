import { fetchCompanyBySlug } from "@/lib/api";
import { usePageSeo } from "@/lib/seo";
import { ArrowLeft, Briefcase, Eye, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import JobCard from "../Shared/JobCard/JobCard";

const CompanyDetails = () => {
  const { slug } = useParams();
  const [state, setState] = useState({
    company: null,
    jobs: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    fetchCompanyBySlug(slug, controller.signal)
      .then((data) => {
        setState({
          company: data?.company || null,
          jobs: Array.isArray(data?.jobs) ? data.jobs : [],
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setState({
          company: null,
          jobs: [],
          loading: false,
          error: err.message || "Company not found.",
        });
      });
    return () => controller.abort();
  }, [slug]);

  usePageSeo({
    title: state.company?.companyName || "Company Profile",
    description: state.company
      ? `Explore ${state.company.openPositions} open roles at ${state.company.companyName}.`
      : "Explore company profile and open roles on Job Finder.",
  });

  if (state.loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-[#4CAF7A] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (state.error || !state.company) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-20 text-center">
        <h1 className="text-3xl font-bold mb-3">Company Not Found</h1>
        <p className="text-muted-foreground mb-6">
          {state.error || "This company currently has no open listings."}
        </p>
        <Link
          to="/companies"
          className="rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-6 py-3"
        >
          Back to Companies
        </Link>
      </div>
    );
  }

  const { company, jobs } = state;

  return (
    <div className="mb-20">
      <div className="p-8 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 mb-12">
        <div className="max-w-screen-xl mx-auto">
          <Link
            to="/companies"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-emerald-200 hover:underline mb-5"
          >
            <ArrowLeft className="h-4 w-4" />
            All Companies
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="h-20 w-20 rounded-2xl bg-white dark:bg-emerald-900 text-[#2f8557] dark:text-[#65e7a1] flex items-center justify-center font-extrabold text-3xl shadow-md shrink-0">
              {company.companyName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
                {company.companyName}
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-800 dark:text-emerald-100">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Briefcase className="h-4 w-4" />
                  {company.openPositions} Open{" "}
                  {company.openPositions === 1 ? "Role" : "Roles"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {company.locations?.join(", ")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  {company.totalViews} Total Views
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10">
        <h2 className="text-2xl font-bold mb-6">
          Open Positions at {company.companyName}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <JobCard key={job._id} allJob={job} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CompanyDetails;
