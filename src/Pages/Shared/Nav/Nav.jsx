import { useAuth } from "@/context/AuthContext";
import { useSavedJobs } from "@/context/SavedJobsContext";
import { useTheme } from "@/context/ThemeContext";
import {
  Bookmark,
  Briefcase,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import LogoWhite from "../../../assets/job-finder-logo-white.png";
import Logo from "../../../assets/job-finder-logo.png";

const navLinkClass = ({ isActive }) =>
  `px-3 py-1.5 rounded-full transition-colors text-base font-semibold ${
    isActive
      ? "text-[#2f8557] dark:text-[#65e7a1] bg-[#65e7a1]/20"
      : "text-foreground/80 hover:text-[#4CAF7A] hover:bg-muted"
  }`;

const mobileNavLinkClass = ({ isActive }) =>
  `block px-3 py-2 rounded-md transition-colors text-base font-semibold ${
    isActive
      ? "text-[#2f8557] dark:text-[#65e7a1] bg-[#65e7a1]/20"
      : "text-foreground hover:bg-muted"
  }`;

const Nav = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, isRecruiter, logout } = useAuth();
  const { savedCount } = useSavedJobs();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsVisible(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
      <nav
        aria-label="Primary"
        className="max-w-screen-xl mx-auto py-3.5 px-5 md:px-10 flex justify-between items-center gap-4"
      >
        <Link to="/" onClick={() => setIsVisible(false)} className="shrink-0">
          <img
            className="w-36 md:w-48 h-auto"
            src={theme === "dark" ? LogoWhite : Logo}
            alt="Job Finder logo"
          />
        </Link>

        <ul className="hidden lg:flex items-center gap-1">
          <li>
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/allJobs" className={navLinkClass}>
              All Jobs
            </NavLink>
          </li>
          <li>
            <NavLink to="/companies" className={navLinkClass}>
              Companies
            </NavLink>
          </li>
          <li>
            <NavLink to="/saved" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                Saved
                {savedCount > 0 && (
                  <span className="rounded-full bg-[#4CAF7A] text-white text-xs font-bold px-1.5 py-0.5 leading-none">
                    {savedCount}
                  </span>
                )}
              </span>
            </NavLink>
          </li>
        </ul>

        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-foreground hover:bg-muted transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to={isRecruiter ? "/admin" : "/dashboard"}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#4CAF7A] px-3.5 py-2 text-sm font-semibold text-[#2f8557] dark:text-[#65e7a1] hover:bg-[#65e7a1]/15 transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                {isRecruiter ? "Recruiter Hub" : "Dashboard"}
              </Link>
              {isRecruiter && (
                <Link
                  to="/uploadNewJob"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white px-4 py-2 text-sm font-bold shadow-sm transition-colors"
                >
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  Post Job
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                title={`Sign out (${user?.email})`}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                Sign In
              </Link>
              <Link
                to="/uploadNewJob"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white px-4 py-2 text-sm font-bold shadow-sm transition-colors"
              >
                Post a Job
              </Link>
            </>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-foreground hover:bg-muted"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center p-2 rounded-md text-foreground hover:bg-muted"
            aria-label="Toggle navigation menu"
            aria-expanded={isVisible}
            aria-controls="mobile-nav-menu"
            onClick={() => setIsVisible((prev) => !prev)}
          >
            {isVisible ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isVisible && (
          <div
            id="mobile-nav-menu"
            className="lg:hidden absolute top-full right-5 mt-2 w-64 rounded-xl bg-card border border-border shadow-2xl p-4 z-50"
          >
            <ul className="space-y-1.5">
              <li>
                <NavLink to="/" end className={mobileNavLinkClass} onClick={() => setIsVisible(false)}>
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/allJobs" className={mobileNavLinkClass} onClick={() => setIsVisible(false)}>
                  All Jobs
                </NavLink>
              </li>
              <li>
                <NavLink to="/companies" className={mobileNavLinkClass} onClick={() => setIsVisible(false)}>
                  Companies
                </NavLink>
              </li>
              <li>
                <NavLink to="/saved" className={mobileNavLinkClass} onClick={() => setIsVisible(false)}>
                  Saved Jobs ({savedCount})
                </NavLink>
              </li>
              {isAuthenticated ? (
                <>
                  <li>
                    <NavLink
                      to={isRecruiter ? "/admin" : "/dashboard"}
                      className={mobileNavLinkClass}
                      onClick={() => setIsVisible(false)}
                    >
                      {isRecruiter ? "Recruiter Hub" : "My Dashboard"}
                    </NavLink>
                  </li>
                  {isRecruiter && (
                    <li>
                      <Link
                        to="/uploadNewJob"
                        onClick={() => setIsVisible(false)}
                        className="block text-center bg-[#4CAF7A] hover:bg-[#54c388] text-white font-bold py-2 px-4 rounded-lg mt-2"
                      >
                        Post New Job
                      </Link>
                    </li>
                  )}
                  <li className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground px-3 mb-1 truncate">
                      {user?.email}
                    </p>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 rounded-md text-red-600 dark:text-red-400 font-semibold hover:bg-muted"
                    >
                      Sign Out
                    </button>
                  </li>
                </>
              ) : (
                <li className="pt-2 space-y-2 border-t border-border">
                  <Link
                    to="/auth"
                    onClick={() => setIsVisible(false)}
                    className="block text-center border border-[#4CAF7A] text-[#2f8557] dark:text-[#65e7a1] font-semibold py-2 px-4 rounded-lg"
                  >
                    Sign In / Demo
                  </Link>
                  <Link
                    to="/uploadNewJob"
                    onClick={() => setIsVisible(false)}
                    className="block text-center bg-[#4CAF7A] hover:bg-[#54c388] text-white font-bold py-2 px-4 rounded-lg"
                  >
                    Post a Job
                  </Link>
                </li>
              )}
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Nav;
