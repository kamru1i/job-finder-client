import ResumePreviewModal from "@/components/ResumePreviewModal";
import { useAuth } from "@/context/AuthContext";
import {
  createAlert,
  deleteAlert,
  fetchAlerts,
  fetchMyApplications,
  updateProfile,
} from "@/lib/api";
import {
  formatShortDate,
  getStatusBadgeClasses,
  JOB_CATEGORIES,
  WORK_MODES,
} from "@/lib/jobUtils";
import { usePageSeo } from "@/lib/seo";
import {
  BellRing,
  Briefcase,
  FileText,
  Loader2,
  Trash2,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";

const CandidateDashboard = () => {
  usePageSeo({ title: "My Dashboard" });

  const { user, setUser } = useAuth();
  const [tab, setTab] = useState("applications");
  const [appsState, setAppsState] = useState({ items: [], loading: true });
  const [alertsState, setAlertsState] = useState({ items: [], loading: true });
  const [previewApp, setPreviewApp] = useState(null);

  // Alert form
  const [alertCategory, setAlertCategory] = useState("");
  const [alertWorkMode, setAlertWorkMode] = useState("");
  const [alertKeywords, setAlertKeywords] = useState("");
  const [alertFrequency, setAlertFrequency] = useState("daily");
  const [creatingAlert, setCreatingAlert] = useState(false);

  // Profile form
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    headline: user?.headline || "",
    skills: Array.isArray(user?.skills) ? user.skills.join(", ") : "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyApplications(controller.signal)
      .then((data) =>
        setAppsState({
          items: Array.isArray(data) ? data : [],
          loading: false,
        })
      )
      .catch(() => setAppsState({ items: [], loading: false }));

    fetchAlerts(false, controller.signal)
      .then((data) =>
        setAlertsState({
          items: Array.isArray(data?.alerts) ? data.alerts : [],
          loading: false,
        })
      )
      .catch(() => setAlertsState({ items: [], loading: false }));

    return () => controller.abort();
  }, []);

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    setCreatingAlert(true);
    try {
      const res = await createAlert({
        email: user.email,
        categories: alertCategory ? [alertCategory] : [],
        workModes: alertWorkMode ? [alertWorkMode] : [],
        keywords: alertKeywords.trim(),
        frequency: alertFrequency,
      });
      setAlertsState((prev) => ({
        ...prev,
        items: [res.alert, ...prev.items],
      }));
      setAlertCategory("");
      setAlertWorkMode("");
      setAlertKeywords("");
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Job alert saved!",
        showConfirmButton: false,
        timer: 1600,
      });
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setCreatingAlert(false);
    }
  };

  const handleDeleteAlert = async (id) => {
    try {
      await deleteAlert(id);
      setAlertsState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item._id !== id),
      }));
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const skills = profileForm.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await updateProfile({
        name: profileForm.name,
        phone: profileForm.phone,
        headline: profileForm.headline,
        skills,
      });
      setUser(res.user);
      Swal.fire("Saved!", "Your profile has been updated.", "success");
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const tabBtn = (id, label, Icon) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
        tab === id
          ? "bg-[#4CAF7A] text-white"
          : "bg-card border border-border text-foreground/80 hover:bg-muted"
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );

  const inputCls =
    "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4CAF7A]";

  return (
    <div className="mb-20">
      <div className="p-10 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 mb-10">
        <div className="max-w-screen-xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            Candidate Dashboard
          </h1>
          <p className="mt-2 text-gray-800 dark:text-emerald-100">
            Welcome back, <b>{user?.name}</b> ({user?.email})
          </p>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10">
        <div className="flex flex-wrap gap-2.5 mb-8">
          {tabBtn(
            "applications",
            `My Applications (${appsState.items.length})`,
            Briefcase
          )}
          {tabBtn("alerts", `Job Alerts (${alertsState.items.length})`, BellRing)}
          {tabBtn("profile", "Profile", User)}
        </div>

        {tab === "applications" && (
          <div className="space-y-4">
            {appsState.loading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="h-7 w-7 animate-spin text-[#4CAF7A]" />
              </div>
            ) : appsState.items.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-12 text-center">
                <h2 className="text-xl font-bold mb-2">No Applications Yet</h2>
                <p className="text-muted-foreground mb-6">
                  Start applying to open roles and track your progress right here.
                </p>
                <Link
                  to="/allJobs"
                  className="inline-flex rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-5 py-2.5"
                >
                  Browse Jobs
                </Link>
              </div>
            ) : (
              appsState.items.map((app) => (
                <article
                  key={app._id}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h2 className="text-xl font-bold">{app.jobTitle}</h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${getStatusBadgeClasses(
                            app.status
                          )}`}
                        >
                          {app.status}
                        </span>
                        {app.aiMatchScore !== null &&
                          app.aiMatchScore !== undefined && (
                            <span className="rounded-full bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1] px-2.5 py-0.5 text-xs font-bold">
                              AI Match: {Math.round(app.aiMatchScore)}%
                            </span>
                          )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {app.companyName} • Applied {formatShortDate(app.appliedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {app.resumePathname && (
                        <button
                          type="button"
                          onClick={() => setPreviewApp(app)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                        >
                          <FileText className="h-4 w-4 text-[#4CAF7A]" />
                          View Resume
                        </button>
                      )}
                      {app.jobId && (
                        <Link
                          to={`/jobDetails/${app.jobId}`}
                          className="rounded-lg bg-muted hover:bg-muted/80 px-3 py-1.5 text-xs font-semibold"
                        >
                          View Role
                        </Link>
                      )}
                    </div>
                  </div>

                  {app.recruiterNotes && (
                    <div className="mt-4 rounded-lg bg-muted/60 p-3 text-sm">
                      <span className="font-bold">Hiring Team Note: </span>
                      {app.recruiterNotes}
                    </div>
                  )}

                  {Array.isArray(app.statusHistory) &&
                    app.statusHistory.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-border/60">
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">
                          Status Timeline
                        </p>
                        <ul className="space-y-1.5 text-xs text-muted-foreground">
                          {app.statusHistory.map((entry, idx) => (
                            <li key={idx} className="flex flex-wrap gap-2">
                              <span className="font-bold text-foreground">
                                {entry.status}
                              </span>
                              <span>• {formatShortDate(entry.changedAt)}</span>
                              {entry.note && <span>— {entry.note}</span>}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </article>
              ))
            )}
          </div>
        )}

        {tab === "alerts" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleCreateAlert}
              className="rounded-2xl border border-border bg-card p-6 space-y-4 h-fit"
            >
              <h2 className="text-xl font-bold">New Job Alert</h2>
              <div>
                <label className="text-xs font-bold block mb-1">Category</label>
                <select
                  value={alertCategory}
                  onChange={(e) => setAlertCategory(e.target.value)}
                  className={inputCls}
                >
                  <option value="">Any Category</option>
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Work Mode</label>
                <select
                  value={alertWorkMode}
                  onChange={(e) => setAlertWorkMode(e.target.value)}
                  className={inputCls}
                >
                  <option value="">Any Work Mode</option>
                  {WORK_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Keywords</label>
                <input
                  type="text"
                  placeholder="E.g. React, Remote, Manager"
                  value={alertKeywords}
                  onChange={(e) => setAlertKeywords(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Frequency</label>
                <select
                  value={alertFrequency}
                  onChange={(e) => setAlertFrequency(e.target.value)}
                  className={inputCls}
                >
                  <option value="daily">Daily Digest</option>
                  <option value="weekly">Weekly Digest</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={creatingAlert}
                className="w-full rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-bold py-2.5 text-sm"
              >
                {creatingAlert ? "Saving..." : "Save Job Alert"}
              </button>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {alertsState.loading ? (
                <div className="py-12 flex justify-center">
                  <Loader2 className="h-7 w-7 animate-spin text-[#4CAF7A]" />
                </div>
              ) : alertsState.items.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">
                  No custom alerts yet. Create one on the left to receive email
                  digests when matching jobs are posted.
                </div>
              ) : (
                alertsState.items.map((alert) => (
                  <div
                    key={alert._id}
                    className="rounded-xl border border-border bg-card p-5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-bold capitalize">
                        {alert.frequency} Alert •{" "}
                        {alert.categories?.length > 0
                          ? alert.categories.join(", ")
                          : "All Categories"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {alert.workModes?.length > 0
                          ? `Mode: ${alert.workModes.join(", ")} • `
                          : ""}
                        {alert.keywords ? `Keyword: "${alert.keywords}" • ` : ""}
                        Sent to: {alert.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAlert(alert._id)}
                      aria-label="Delete alert"
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-xl rounded-2xl border border-border bg-card p-6 space-y-4"
          >
            <h2 className="text-xl font-bold">Profile Settings</h2>
            <div>
              <label className="text-sm font-semibold block mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, name: e.target.value }))
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-sm font-semibold block mb-1">Phone</label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, phone: e.target.value }))
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-sm font-semibold block mb-1">Headline</label>
              <input
                type="text"
                placeholder="E.g. Full Stack JavaScript Developer"
                value={profileForm.headline}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, headline: e.target.value }))
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-sm font-semibold block mb-1">
                Skills (comma separated)
              </label>
              <input
                type="text"
                placeholder="React, Node.js, MongoDB, TypeScript"
                value={profileForm.skills}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, skills: e.target.value }))
                }
                className={inputCls}
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-bold px-6 py-2.5 text-sm"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>
        )}
      </div>

      {previewApp && (
        <ResumePreviewModal
          application={previewApp}
          onClose={() => setPreviewApp(null)}
        />
      )}
    </div>
  );
};

export default CandidateDashboard;
