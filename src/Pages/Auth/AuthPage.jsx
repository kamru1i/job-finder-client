import { useAuth } from "@/context/AuthContext";
import { usePageSeo } from "@/lib/seo";
import { Briefcase, Loader2, ShieldCheck, UserCheck } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const AuthPage = () => {
  usePageSeo({
    title: "Sign In or Create Account",
    description: "Sign in to your candidate or recruiter account on Job Finder.",
  });

  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("candidate");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login, register, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectAfterAuth = (user) => {
    const fromPath = location.state?.from?.pathname;
    if (fromPath && fromPath !== "/auth") {
      navigate(fromPath, { replace: true });
      return;
    }
    navigate(user?.role === "recruiter" ? "/admin" : "/dashboard", {
      replace: true,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user =
        mode === "login"
          ? await login({ email, password })
          : await register({ name, email, password, role, company });
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Welcome, ${user.name}!`,
        showConfirmButton: false,
        timer: 1600,
      });
      redirectAfterAuth(user);
    } catch (err) {
      Swal.fire("Authentication Failed", err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (demoRole) => {
    setSubmitting(true);
    try {
      const user = await demoLogin(demoRole);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Signed in as ${user.name}`,
        showConfirmButton: false,
        timer: 1600,
      });
      redirectAfterAuth(user);
    } catch (err) {
      Swal.fire("Demo Sign-In Failed", err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4CAF7A]";

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[#4CAF7A] border-b-8 bg-card p-8 shadow-2xl">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold mb-1">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in to track applications, save roles, or manage job listings.
          </p>
        </div>

        {/* One-Click Portfolio Demo Access */}
        <div className="mb-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-[#4CAF7A]/30 p-3.5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#2f8557] dark:text-[#65e7a1] mb-2.5 text-center">
            Instant Portfolio Demo Access
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemo("recruiter")}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white text-xs font-bold py-2.5 px-3 disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              Demo Recruiter
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemo("candidate")}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#4CAF7A] text-[#2f8557] dark:text-[#65e7a1] hover:bg-[#65e7a1]/20 text-xs font-bold py-2.5 px-3 disabled:opacity-60"
            >
              <UserCheck className="h-4 w-4" />
              Demo Candidate
            </button>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 mb-5">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-md py-2 text-sm font-bold transition-colors ${
              mode === "login"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-md py-2 text-sm font-bold transition-colors ${
              mode === "register"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRole("candidate")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-semibold ${
                      role === "candidate"
                        ? "border-[#4CAF7A] bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1]"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    <UserCheck className="h-4 w-4" /> Candidate
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("recruiter")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-semibold ${
                      role === "recruiter"
                        ? "border-[#4CAF7A] bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1]"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    <Briefcase className="h-4 w-4" /> Recruiter
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="auth-name" className="block text-sm font-semibold mb-1">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className={inputCls}
                />
              </div>

              {role === "recruiter" && (
                <div>
                  <label htmlFor="auth-company" className="block text-sm font-semibold mb-1">
                    Company Name
                  </label>
                  <input
                    id="auth-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="E.g. Acme Corp"
                    className={inputCls}
                  />
                </div>
              )}
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-semibold mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-semibold mb-1">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className={inputCls}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] disabled:opacity-60 text-white font-bold py-2.5 text-sm transition-colors"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthPage;
