import { fetchAnalytics } from "@/lib/api";
import { Briefcase, Eye, Loader2, Mail, TrendingUp, Users } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PIE_COLORS = ["#f59e0b", "#3b82f6", "#8b5cf6", "#10b981", "#ef4444"];

const AnalyticsTab = () => {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    fetchAnalytics(controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err) => {
        if (err.name === "AbortError") return;
        setState({ data: null, loading: false, error: err.message });
      });
    return () => controller.abort();
  }, []);

  if (state.loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#4CAF7A]" />
      </div>
    );
  }

  if (state.error || !state.data) {
    return (
      <p className="text-red-600 dark:text-red-400">
        {state.error || "Could not load analytics."}
      </p>
    );
  }

  const { kpis, jobsByCategory, applicationsByStatus, applicationsTrend, topViewedJobs } =
    state.data;

  const cards = [
    { label: "Open Jobs", value: kpis.openJobs, icon: Briefcase },
    { label: "Total Applications", value: kpis.totalApplications, icon: Users },
    { label: "Total Job Views", value: kpis.totalViews.toLocaleString(), icon: Eye },
    { label: "Conversion Rate", value: `${kpis.conversionRate}%`, icon: TrendingUp },
    { label: "Subscribers / Alerts", value: `${kpis.totalSubscribers} / ${kpis.totalAlerts}`, icon: Mail },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-border border-b-4 border-b-[#4CAF7A] bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between text-muted-foreground mb-2">
                <span className="text-xs font-semibold uppercase tracking-wide">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-[#4CAF7A]" />
              </div>
              <p className="text-2xl font-extrabold">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-bold text-lg mb-4">Applications (Last 14 Days)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={applicationsTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="applications"
                  stroke="#4CAF7A"
                  fill="#65e7a1"
                  fillOpacity={0.35}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-bold text-lg mb-4">ATS Status Breakdown</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={applicationsByStatus}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  label={({ status, count }) => (count > 0 ? `${status}: ${count}` : "")}
                >
                  {applicationsByStatus.map((entry, idx) => (
                    <Cell
                      key={entry.status}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-bold text-lg mb-4">Jobs by Category</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={jobsByCategory} margin={{ bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis
                dataKey="category"
                angle={-25}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 11 }}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="jobs" fill="#4CAF7A" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 overflow-x-auto">
        <h2 className="font-bold text-lg mb-4">Top Viewed Roles</h2>
        <table className="w-full text-sm text-left">
          <thead className="border-b border-border text-xs uppercase text-muted-foreground">
            <tr>
              <th className="py-2 pr-4">Job Title</th>
              <th className="py-2 pr-4">Company</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-4">Views</th>
              <th className="py-2 pr-4">Applications</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {topViewedJobs.map((job) => (
              <tr key={job._id}>
                <td className="py-3 pr-4 font-semibold">{job.jobTitle}</td>
                <td className="py-3 pr-4 text-muted-foreground">{job.companyName}</td>
                <td className="py-3 pr-4 text-muted-foreground">{job.jobCategory}</td>
                <td className="py-3 pr-4 font-bold">{job.views}</td>
                <td className="py-3 pr-4">{job.applications}</td>
                <td className="py-3 capitalize">{job.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AnalyticsTab;
