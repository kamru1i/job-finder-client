import { AlertTriangle, Briefcase, Home } from "lucide-react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

const ErrorPage = ({ notFound = false }) => {
  const routeError = useRouteError();
  const is404 =
    notFound ||
    (isRouteErrorResponse(routeError) && routeError.status === 404);

  const title = is404 ? "Page Not Found" : "Something Went Wrong";
  const description = is404
    ? "The page you are looking for doesn't exist or may have been moved."
    : isRouteErrorResponse(routeError)
      ? routeError.statusText || "We encountered an unexpected error."
      : routeError?.message ||
        "We couldn't load this page right now. Please try again.";

  return (
    <div className="min-h-[65vh] flex items-center justify-center px-6 py-20">
      <div className="max-w-lg w-full text-center rounded-2xl border border-[#4CAF7A] border-b-8 px-8 py-12 shadow-xl bg-card">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#65e7a1]/30 text-[#2f8557] dark:text-[#65e7a1]">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="text-sm font-bold uppercase tracking-widest text-[#4CAF7A] mb-2">
          {is404 ? "Error 404" : "Unexpected Error"}
        </p>
        <h1 className="text-3xl font-extrabold text-foreground mb-3">{title}</h1>
        <p className="text-muted-foreground mb-8">{description}</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-5 py-3 transition-transform hover:scale-105"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            to="/allJobs"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#4CAF7A] text-[#2f8557] dark:text-[#65e7a1] hover:bg-[#65e7a1]/20 font-semibold px-5 py-3 transition-colors"
          >
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            Browse All Jobs
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
