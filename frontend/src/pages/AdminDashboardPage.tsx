import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Shield,
  Users,
  XCircle,
} from "lucide-react";
import api from "../lib/api";
import { useToastStore } from "../store/toastStore";
import type { Company, Job, User } from "../types";
import { AnimatedCounter } from "../components/ui/AnimatedCounter";
import { DashboardSkeleton } from "../components/ui/Skeletons";

interface AdminData {
  kpis: {
    total_users: number;
    candidates: number;
    recruiters: number;
    total_jobs: number;
    pending_jobs: number;
    total_companies: number;
    verified_companies: number;
    total_applications: number;
  };
  category_chart: { category: string; count: number }[];
  growth_series: { month: string; candidates: number; recruiters: number; jobs: number }[];
  users: User[];
  jobs: Job[];
  companies: Company[];
}

export function AdminDashboardPage() {
  const pushToast = useToastStore((s) => s.push);
  const [data, setData] = useState<AdminData | null>(null);
  const [tab, setTab] = useState<"analytics" | "users" | "jobs" | "companies">("analytics");
  const [loading, setLoading] = useState(true);

  const loadAdmin = () => {
    setLoading(true);
    api
      .get("/dashboard/admin/")
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAdmin();
  }, []);

  const toggleUser = async (userId: number) => {
    try {
      const { data: updated } = await api.patch(`/dashboard/admin/users/${userId}/toggle/`);
      setData((prev) =>
        prev
          ? { ...prev, users: prev.users.map((u) => (u.id === userId ? updated : u)) }
          : prev
      );
      pushToast({
        type: "info",
        title: `${updated.full_name} is now ${updated.is_active ? "Active" : "Suspended"}`,
      });
    } catch {
      pushToast({ type: "error", title: "Could not update user status" });
    }
  };

  const setJobStatus = async (jobId: number, status: string) => {
    try {
      const { data: updated } = await api.patch(`/dashboard/admin/jobs/${jobId}/status/`, {
        status,
      });
      setData((prev) =>
        prev
          ? { ...prev, jobs: prev.jobs.map((j) => (j.id === jobId ? updated : j)) }
          : prev
      );
      pushToast({ type: "success", title: `Job status set to ${status}` });
    } catch {
      pushToast({ type: "error", title: "Job approval failed" });
    }
  };

  const toggleVerifyCompany = async (companyId: number) => {
    try {
      const { data: updated } = await api.patch(
        `/dashboard/admin/companies/${companyId}/verify/`
      );
      setData((prev) =>
        prev
          ? {
              ...prev,
              companies: prev.companies.map((c) => (c.id === companyId ? updated : c)),
            }
          : prev
      );
      pushToast({
        type: "success",
        title: updated.is_verified ? "Company verified" : "Verification removed",
      });
    } catch {
      pushToast({ type: "error", title: "Verification update failed" });
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="hf-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500 mb-1">
            <Shield className="w-3.5 h-3.5" /> Platform Governance & Trust
          </span>
          <h1 className="font-display text-3xl font-extrabold text-hf-text">
            Admin Control Center
          </h1>
          <p className="text-sm text-hf-muted mt-1">
            Manage users, approve job listings, verify companies, and monitor platform growth.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "analytics", label: "Platform Analytics" },
          { id: "users", label: `Users & Recruiters (${data?.users.length || 0})` },
          { id: "jobs", label: `Job Approvals (${data?.kpis.pending_jobs || 0} pending)` },
          { id: "companies", label: `Companies (${data?.companies.length || 0})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              tab === t.id
                ? "hf-gradient-bg text-white border-transparent shadow-glow"
                : "border-hf-border bg-hf-surface text-hf-muted hover:text-hf-text"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "analytics" && data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Users", val: data.kpis.total_users, icon: Users },
              { label: "Published Jobs", val: data.kpis.total_jobs, icon: Briefcase },
              { label: "Verified Companies", val: data.kpis.verified_companies, icon: Building2 },
              {
                label: "Total Applications",
                val: data.kpis.total_applications,
                icon: CheckCircle2,
              },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className="hf-card rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-hf-muted">
                    <span>{k.label}</span>
                    <Icon className="w-4 h-4 text-hf-accent" />
                  </div>
                  <p className="font-display text-3xl font-extrabold text-hf-text mt-2">
                    <AnimatedCounter value={k.val} />
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="hf-card rounded-2xl p-6">
              <h2 className="font-display text-base font-bold text-hf-text mb-4">
                Platform User & Job Growth
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.growth_series}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="candidates"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.2}
                    />
                    <Area
                      type="monotone"
                      dataKey="jobs"
                      stroke="#06b6d4"
                      fill="#06b6d4"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="hf-card rounded-2xl p-6">
              <h2 className="font-display text-base font-bold text-hf-text mb-4">
                Jobs by Category
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.category_chart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                    <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "users" && data && (
        <div className="hf-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-hf-border bg-hf-surfaceAlt/60 text-hf-muted uppercase">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hf-border">
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-4">
                      <p className="font-bold text-hf-text">{u.full_name}</p>
                      <p className="text-hf-muted">{u.email}</p>
                    </td>
                    <td className="p-4 capitalize font-semibold text-hf-text">{u.role}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          u.is_active
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-rose-500/15 text-rose-500"
                        }`}
                      >
                        {u.is_active ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {u.role !== "admin" && (
                        <button
                          onClick={() => toggleUser(u.id)}
                          className="px-3 py-1.5 rounded-xl border border-hf-border font-semibold text-hf-text hover:bg-hf-surfaceAlt"
                        >
                          {u.is_active ? "Suspend" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "jobs" && data && (
        <div className="space-y-3">
          {data.jobs.map((job) => (
            <div
              key={job.id}
              className="hf-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display font-bold text-sm text-hf-text">{job.title}</p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      job.status === "active"
                        ? "bg-emerald-500/15 text-emerald-500"
                        : job.status === "pending"
                          ? "bg-amber-500/15 text-amber-500"
                          : "bg-rose-500/15 text-rose-500"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                <p className="text-xs text-hf-muted mt-0.5">
                  {job.company_name} · {job.category} · {job.location}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setJobStatus(job.id, "active")}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-500 text-xs font-bold inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                </button>
                <button
                  onClick={() => setJobStatus(job.id, "rejected")}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-bold inline-flex items-center gap-1"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "companies" && data && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.companies.map((c) => (
            <div key={c.id} className="hf-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base text-hf-text flex items-center gap-1.5">
                    {c.name}
                    {c.is_verified && <BadgeCheck className="w-4 h-4 text-hf-accent" />}
                  </h3>
                  <span className="text-xs text-hf-muted">{c.open_jobs_count} jobs</span>
                </div>
                <p className="text-xs text-hf-muted mt-1">
                  {c.industry} · {c.location}
                </p>
              </div>
              <button
                onClick={() => toggleVerifyCompany(c.id)}
                className={`w-full py-2 rounded-xl text-xs font-bold border transition-all ${
                  c.is_verified
                    ? "border-hf-border text-hf-muted hover:text-hf-text"
                    : "hf-gradient-bg text-white border-transparent"
                }`}
              >
                {c.is_verified ? "Revoke Verification" : "Verify Company"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
