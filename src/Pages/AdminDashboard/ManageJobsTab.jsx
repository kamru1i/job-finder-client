import DeadlineBadge from "@/components/DeadlineBadge";
import { deleteJob, fetchAllJobs, updateJob } from "@/lib/api";
import { Edit3, Loader2, Search, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";

const ManageJobsTab = () => {
  const [state, setState] = useState({ items: [], loading: true, error: null });
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchAllJobs({ status: "all" }, controller.signal)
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
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return state.items;
    return state.items.filter(
      (j) =>
        j.jobTitle.toLowerCase().includes(q) ||
        j.companyName.toLowerCase().includes(q) ||
        j.jobCategory.toLowerCase().includes(q)
    );
  }, [query, state.items]);

  const handleToggleFeatured = async (job) => {
    try {
      const res = await updateJob(job._id, { featuredJob: !job.featuredJob });
      setState((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item._id === job._id ? res.job : item
        ),
      }));
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  const handleStatusChange = async (job, nextStatus) => {
    try {
      const res = await updateJob(job._id, { status: nextStatus });
      setState((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item._id === job._id ? res.job : item
        ),
      }));
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Status set to ${nextStatus}`,
        showConfirmButton: false,
        timer: 1400,
      });
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  const handleDelete = async (job) => {
    const result = await Swal.fire({
      title: `Delete "${job.jobTitle}"?`,
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Delete",
    });
    if (!result.isConfirmed) return;

    try {
      await deleteJob(job._id);
      setState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item._id !== job._id),
      }));
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Job deleted",
        showConfirmButton: false,
        timer: 1400,
      });
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  if (state.loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#4CAF7A]" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter jobs..."
            aria-label="Filter managed jobs"
            className="w-full rounded-lg border border-input bg-card pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          Showing {filtered.length} of {state.items.length} jobs
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-border text-xs uppercase text-muted-foreground">
            <tr>
              <th className="p-4">Role</th>
              <th className="p-4">Category</th>
              <th className="p-4">Deadline</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-center">Featured</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {filtered.map((job) => (
              <tr key={job._id} className="hover:bg-muted/30">
                <td className="p-4">
                  <Link
                    to={`/jobDetails/${job._id}`}
                    className="font-bold hover:text-[#4CAF7A]"
                  >
                    {job.jobTitle}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {job.companyName} • {job.views || 0} views
                  </p>
                </td>
                <td className="p-4 text-muted-foreground">{job.jobCategory}</td>
                <td className="p-4">
                  <DeadlineBadge deadline={job.deadline} status={job.status} />
                </td>
                <td className="p-4">
                  <select
                    value={job.status || "open"}
                    onChange={(e) => handleStatusChange(job, e.target.value)}
                    aria-label={`Change status for ${job.jobTitle}`}
                    className="rounded-md border border-input bg-background px-2 py-1 text-xs font-semibold"
                  >
                    <option value="open">Open</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                </td>
                <td className="p-4 text-center">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(job)}
                    aria-label="Toggle featured job"
                    className="p-1.5 rounded-lg hover:bg-muted"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        job.featuredJob
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  </button>
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Link
                      to={`/uploadNewJob?edit=${job._id}`}
                      aria-label={`Edit ${job.jobTitle}`}
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                    >
                      <Edit3 className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(job)}
                      aria-label={`Delete ${job.jobTitle}`}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageJobsTab;
