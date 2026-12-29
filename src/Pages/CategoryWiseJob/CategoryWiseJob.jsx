import { usePageSeo } from "@/lib/seo";
import { Link, useLoaderData, useParams } from "react-router-dom";
import JobCard from "../Shared/JobCard/JobCard";

const CategoryWiseJob = () => {
  const { categoryName } = useParams();
  const categoryJobs = useLoaderData();

  usePageSeo({
    title: `${categoryName} Jobs`,
    description: `Browse open ${categoryName} roles on Job Finder.`,
  });

  const filteredJobs = Array.isArray(categoryJobs)
    ? categoryJobs.filter((job) => job.jobCategory === categoryName)
    : [];

  return (
    <div className="mb-20">
      <div className="p-10 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 flex items-center justify-center mb-12 flex-col">
        <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white">
          {categoryName}
        </h1>
        <p className="mt-3 w-full sm:w-2/3 md:w-1/2 lg:w-1/3 text-center text-base md:text-lg text-gray-800 dark:text-emerald-100">
          Explore {filteredJobs.length} open{" "}
          {filteredJobs.length === 1 ? "role" : "roles"} in <b>{categoryName}</b>.
        </p>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10">
        {filteredJobs.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-border bg-card px-6">
            <h2 className="text-2xl font-bold mb-3">
              No Jobs Found in {categoryName}
            </h2>
            <p className="text-muted-foreground mb-8">
              There are currently no open positions in this category. Check back
              soon or explore all available roles.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/allJobs"
                className="inline-flex items-center justify-center rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-6 py-3"
              >
                Browse All Jobs
              </Link>
              <Link
                to="/uploadNewJob"
                className="inline-flex items-center justify-center rounded-lg border border-[#4CAF7A] text-[#2f8557] dark:text-[#65e7a1] font-semibold px-6 py-3"
              >
                Post a Job
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredJobs.map((job) => (
              <JobCard key={job._id} allJob={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryWiseJob;
