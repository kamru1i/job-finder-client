import ProtectedRoute from "@/components/ProtectedRoute";
import { fetchAllJobs, fetchJobById } from "@/lib/api";
import Main from "@/Main/Main";
import AdminDashboard from "@/Pages/AdminDashboard/AdminDashboard";
import AllJobs from "@/Pages/AllJobs/AllJobs";
import ApplyNow from "@/Pages/ApplyNow/ApplyNow";
import AuthPage from "@/Pages/Auth/AuthPage";
import CandidateDashboard from "@/Pages/CandidateDashboard/CandidateDashboard";
import CategoryWiseJob from "@/Pages/CategoryWiseJob/CategoryWiseJob";
import Companies from "@/Pages/Companies/Companies";
import CompanyDetails from "@/Pages/Companies/CompanyDetails";
import Home from "@/Pages/Home/Home/Home";
import JobDetails from "@/Pages/JobDetails/JobDetails";
import SavedJobs from "@/Pages/SavedJobs/SavedJobs";
import ErrorPage from "@/Pages/Shared/ErrorPage/ErrorPage";
import UploadNewJob from "@/Pages/UploadNewJob/UploadNewJob";
import { createBrowserRouter } from "react-router-dom";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Main />,
    errorElement: <ErrorPage />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/allJobs", element: <AllJobs /> },
      { path: "/companies", element: <Companies /> },
      { path: "/companies/:slug", element: <CompanyDetails /> },
      { path: "/saved", element: <SavedJobs /> },
      { path: "/auth", element: <AuthPage /> },
      {
        path: "/jobDetails/:id",
        element: <JobDetails />,
        loader: ({ params, request }) => fetchJobById(params.id, request.signal),
      },
      {
        path: "/applyNow/:id",
        element: <ApplyNow />,
        loader: ({ params, request }) => fetchJobById(params.id, request.signal),
      },
      {
        path: "/category/:categoryName",
        element: <CategoryWiseJob />,
        loader: ({ request }) => fetchAllJobs(undefined, request.signal),
      },
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            <CandidateDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin",
        element: (
          <ProtectedRoute role="recruiter">
            <AdminDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "/uploadNewJob",
        element: (
          <ProtectedRoute role="recruiter">
            <UploadNewJob />
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <ErrorPage notFound /> },
    ],
  },
]);

export default router;
