import { useAuth } from "@/context/AuthContext";
import { ShieldAlert } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-[#4CAF7A] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  if (role && user?.role !== role) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full text-center rounded-2xl border border-[#4CAF7A] border-b-8 p-10 bg-card shadow-xl">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Recruiter Access Required</h1>
          <p className="text-muted-foreground mb-6">
            This area is reserved for recruiter accounts. Sign in with a recruiter
            account or try the Demo Recruiter button on the Sign In page.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/dashboard"
              className="rounded-lg border border-[#4CAF7A] px-4 py-2.5 font-semibold text-[#2f8557] dark:text-[#65e7a1]"
            >
              My Dashboard
            </Link>
            <Link
              to="/auth"
              className="rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white px-4 py-2.5 font-semibold"
            >
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
