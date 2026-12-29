import { useAuth } from "@/context/AuthContext";
import { usePageSeo } from "@/lib/seo";
import {
  BarChart3,
  BellRing,
  Briefcase,
  Loader2,
  Plus,
  Users,
} from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import AlertsTab from "./AlertsTab";
import AtsPipelineTab from "./AtsPipelineTab";
import ManageJobsTab from "./ManageJobsTab";

const AnalyticsTab = lazy(() => import("./AnalyticsTab"));

const AdminDashboard = () => {
  usePageSeo({ title: "Recruiter Hub & ATS" });

  const { user } = useAuth();
  const [tab, setTab] = useState("analytics");

  const tabBtn = (id, label, Icon) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
        tab === id
          ? "bg-[#4CAF7A] text-white shadow-sm"
          : "bg-card border border-border text-foreground/80 hover:bg-muted"
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );

  return (
    <div className="mb-20">
      <div className="p-10 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 mb-10">
        <div className="max-w-screen-xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Recruiter Hub &amp; ATS
            </h1>
            <p className="mt-2 text-gray-800 dark:text-emerald-100">
              Signed in as <b>{user?.name}</b> • Manage postings, candidate
              pipeline, alerts, and hiring analytics.
            </p>
          </div>
          <Link
            to="/uploadNewJob"
            className="inline-flex items-center gap-2 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white font-bold px-5 py-3 text-sm shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Post New Job
          </Link>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10">
        <div className="flex flex-wrap gap-2.5 mb-8">
          {tabBtn("analytics", "Analytics", BarChart3)}
          {tabBtn("jobs", "Manage Jobs", Briefcase)}
          {tabBtn("ats", "ATS Pipeline", Users)}
          {tabBtn("alerts", "Job Alerts & Subscribers", BellRing)}
        </div>

        {tab === "analytics" && (
          <Suspense
            fallback={
              <div className="py-16 flex justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#4CAF7A]" />
              </div>
            }
          >
            <AnalyticsTab />
          </Suspense>
        )}
        {tab === "jobs" && <ManageJobsTab />}
        {tab === "ats" && <AtsPipelineTab />}
        {tab === "alerts" && <AlertsTab />}
      </div>
    </div>
  );
};

export default AdminDashboard;
