import ResumePreviewModal from "@/components/ResumePreviewModal";
import { fetchAllApplications, updateApplicationStatus } from "@/lib/api";
import {
  APPLICATION_STATUSES,
  formatShortDate,
  getStatusBadgeClasses,
} from "@/lib/jobUtils";
import { FileText, Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

const AtsPipelineTab = () => {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [state, setState] = useState({ items: [], loading: true, error: null });
  const [draftNotes, setDraftNotes] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [previewApp, setPreviewApp] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchAllApplications({ status: statusFilter, search }, controller.signal)
        .then((data) => {
          setState({
            items: Array.isArray(data) ? data : [],
            loading: false,
            error: null,
          });
        })
        .catch((err) => {
          if (err.name === "AbortError") return;
          setState({ items: [], loading: false, error: err.message });
        });
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [statusFilter, search]);

  const handleUpdate = async (app, nextStatus) => {
    setSavingId(app._id);
    try {
      const note =
        draftNotes[app._id] !== undefined
          ? draftNotes[app._id]
          : app.recruiterNotes || "";
      const res = await updateApplicationStatus(app._id, {
        status: nextStatus,
        recruiterNotes: note,
      });
      setState((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item._id === app._id ? res.application : item
        ),
      }));
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: res.emailSent
          ? `Moved to ${nextStatus} & email sent`
          : `Moved to ${nextStatus}`,
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (err) {
      Swal.fire("Update Failed", err.message, "error");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search candidate, email, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search applications"
            className="w-full rounded-lg border border-input bg-card pl-9 pr-3 py-2 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter applications by status"
          className="rounded-lg border border-input bg-card px-3 py-2 text-sm font-semibold"
        >
          <option value="all">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {state.loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#4CAF7A]" />
        </div>
      ) : state.items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
          No applications match the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {state.items.map((app) => (
            <article
              key={app._id}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-bold text-lg">{app.name}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${getStatusBadgeClasses(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>
                    {app.aiMatchScore !== null && app.aiMatchScore !== undefined && (
                      <span className="rounded-full bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1] px-2.5 py-0.5 text-xs font-bold">
                        AI Match: {Math.round(app.aiMatchScore)}%
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {app.email} • {app.phone} • Applied {formatShortDate(app.appliedAt)}
                  </p>
                  <p className="text-sm font-semibold mt-1">
                    Role: {app.jobTitle} ({app.companyName})
                  </p>
                </div>

                {app.resumePathname && (
                  <button
                    type="button"
                    onClick={() => setPreviewApp(app)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#4CAF7A] text-[#2f8557] dark:text-[#65e7a1] px-3.5 py-2 text-xs font-bold hover:bg-[#65e7a1]/15"
                  >
                    <FileText className="h-4 w-4" />
                    Preview PDF Resume
                  </button>
                )}
              </div>

              <p className="text-sm text-muted-foreground bg-muted/40 rounded-lg p-3">
                {app.yourself}
              </p>

              {app.coverLetter && (
                <details className="text-sm">
                  <summary className="cursor-pointer font-semibold text-[#2f8557] dark:text-[#65e7a1]">
                    View Cover Letter
                  </summary>
                  <p className="mt-2 whitespace-pre-line text-muted-foreground bg-muted/30 rounded-lg p-3">
                    {app.coverLetter}
                  </p>
                </details>
              )}

              <div className="pt-3 border-t border-border/60 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <input
                  type="text"
                  placeholder="Optional note to candidate (emailed on status change)..."
                  value={
                    draftNotes[app._id] !== undefined
                      ? draftNotes[app._id]
                      : app.recruiterNotes || ""
                  }
                  onChange={(e) =>
                    setDraftNotes((prev) => ({
                      ...prev,
                      [app._id]: e.target.value,
                    }))
                  }
                  className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
                <select
                  disabled={savingId === app._id}
                  value={app.status}
                  onChange={(e) => handleUpdate(app, e.target.value)}
                  aria-label={`Update status for ${app.name}`}
                  className="rounded-lg border border-[#4CAF7A] bg-background px-3 py-2 text-sm font-bold"
                >
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}

      {previewApp && (
        <ResumePreviewModal
          application={previewApp}
          onClose={() => setPreviewApp(null)}
        />
      )}
    </div>
  );
};

export default AtsPipelineTab;
