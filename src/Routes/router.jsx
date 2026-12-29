/* eslint-disable react-refresh/only-export-components */
import ProtectedRoute from "@/components/ProtectedRoute";
import { fetchAllJobs, fetchJobById } from "@/lib/api";
import Main from "@/Main/Main";
import Home from "@/Pages/Home/Home/Home";
import ErrorPage from "@/Pages/Shared/ErrorPage/ErrorPage";
import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

const AdminDashboard = lazy(() =>
  import("@/Pages/AdminDashboard/AdminDashboard")
);
const AllJobs = lazy(() => import("@/Pages/AllJobs/AllJobs"));
const ApplyNow = lazy(() => import("@/Pages/ApplyNow/ApplyNow"));
const AuthPage = lazy(() => import("@/Pages/Auth/AuthPage"));
const CandidateDashboard = lazy(() =>
  import("@/Pages/CandidateDashboard/CandidateDashboard")
);
const CategoryWiseJob = lazy(() =>
  import("@/Pages/CategoryWiseJob/CategoryWiseJob")
);
const Companies = lazy(() => import("@/Pages/Companies/Companies"));
const CompanyDetails = lazy(() => import("@/Pages/Companies/CompanyDetails"));
const JobDetails = lazy(() => import("@/Pages/JobDetails/JobDetails"));
const SavedJobs = lazy(() => import("@/Pages/SavedJobs/SavedJobs"));
const UploadNewJob = lazy(() => import("@/Pages/UploadNewJob/UploadNewJob"));

const loadingFallback = (
  <div className="min-h-[50vh] flex items-center justify-center">
    <div
      className="h-10 w-10 rounded-full border-4 border-[#4CAF7A] border-t-transparent animate-spin"
      aria-label="Loading page"
    />
  </div>
);

const withSuspense = (element) => (
  <Suspense fallback={loadingFallback}>{element}</Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Main />,
    errorElement: <ErrorPage />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/allJobs", element: withSuspense(<AllJobs />) },
      { path: "/companies", element: withSuspense(<Companies />) },
      { path: "/companies/:slug", element: withSuspense(<CompanyDetails />) },
      { path: "/saved", element: withSuspense(<SavedJobs />) },
      { path: "/auth", element: withSuspense(<AuthPage />) },
      {
        path: "/jobDetails/:id",
        element: withSuspense(<JobDetails />),
        loader: ({ params, request }) => fetchJobById(params.id, request.signal),
      },
      {
        path: "/applyNow/:id",
        element: withSuspense(<ApplyNow />),
        loader: ({ params, request }) => fetchJobById(params.id, request.signal),
      },
      {
        path: "/category/:categoryName",
        element: withSuspense(<CategoryWiseJob />),
        loader: ({ request }) => fetchAllJobs(undefined, request.signal),
      },
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            {withSuspense(<CandidateDashboard />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin",
        element: (
          <ProtectedRoute role="recruiter">
            {withSuspense(<AdminDashboard />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "/uploadNewJob",
        element: (
          <ProtectedRoute role="recruiter">
            {withSuspense(<UploadNewJob />)}
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <ErrorPage notFound /> },
    ],
  },
]);

export default router;
