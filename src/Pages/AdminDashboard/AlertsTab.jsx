import {
  deleteAlert,
  fetchAlerts,
  triggerJobAlertsDigest,
} from "@/lib/api";
import { formatShortDate } from "@/lib/jobUtils";
import { BellRing, Loader2, Send, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

const AlertsTab = () => {
  const [state, setState] = useState({
    alerts: [],
    subscriberCount: 0,
    loading: true,
  });
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchAlerts(true, controller.signal)
      .then((data) => {
        setState({
          alerts: Array.isArray(data?.alerts) ? data.alerts : [],
          subscriberCount: data?.subscriberCount || 0,
          loading: false,
        });
      })
      .catch(() =>
        setState({ alerts: [], subscriberCount: 0, loading: false })
      );
    return () => controller.abort();
  }, []);

  const handleTrigger = async () => {
    setRunning(true);
    try {
      const res = await triggerJobAlertsDigest();
      Swal.fire(
        "Digest Triggered",
        `Processed ${res.processed} alert(s), sent ${res.emailsSent} email(s).`,
        "success"
      );
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setRunning(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAlert(id);
      setState((prev) => ({
        ...prev,
        alerts: prev.alerts.filter((item) => item._id !== id),
      }));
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
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold inline-flex items-center gap-2">
            <BellRing className="h-5 w-5 text-[#4CAF7A]" />
            Scheduled Job Alert Digests
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            <b>{state.subscriberCount}</b> newsletter subscribers •{" "}
            <b>{state.alerts.length}</b> active custom alerts • Runs daily at
            09:00 UTC via Vercel Schedules.
          </p>
        </div>
        <button
          type="button"
          onClick={handleTrigger}
          disabled={running}
          className="inline-flex items-center gap-2 rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] disabled:opacity-60 text-white font-bold px-4 py-2.5 text-sm"
        >
          {running ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Send Digest Now
        </button>
      </div>

      {state.alerts.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">
          No active job alerts yet. Users can create them from the Home banner or
          Candidate Dashboard.
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-4">Email</th>
                <th className="p-4">Categories</th>
                <th className="p-4">Keywords</th>
                <th className="p-4">Frequency</th>
                <th className="p-4">Last Sent</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {state.alerts.map((alert) => (
                <tr key={alert._id}>
                  <td className="p-4 font-semibold">{alert.email}</td>
                  <td className="p-4 text-muted-foreground">
                    {alert.categories?.length > 0
                      ? alert.categories.join(", ")
                      : "All"}
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {alert.keywords || "—"}
                  </td>
                  <td className="p-4 capitalize">{alert.frequency}</td>
                  <td className="p-4 text-muted-foreground">
                    {alert.lastSentAt ? formatShortDate(alert.lastSentAt) : "Never"}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(alert._id)}
                      aria-label="Delete alert"
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AlertsTab;
