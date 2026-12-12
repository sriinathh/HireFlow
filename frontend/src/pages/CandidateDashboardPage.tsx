import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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
  ArrowRight,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Sparkles,
  UserCheck,
  Video,
} from "lucide-react";
import api from "../lib/api";
import { formatRelativeDate, STATUS_COLORS } from "../lib/format";
import { useAuthStore } from "../store/authStore";
import type { Application, Interview, Job } from "../types";
import { AnimatedCounter } from "../components/ui/AnimatedCounter";
import { CompanyLogo } from "../components/ui/CompanyLogo";
import { DashboardSkeleton } from "../components/ui/Skeletons";

interface CandidateOverview {
  kpis: {
    total_applications: number;
    shortlisted: number;
    interviews_scheduled: number;
    saved_jobs: number;
    profile_completion: number;
  };
  pipeline_chart: { name: string; value: number }[];
  activity_series: { label: string; applications: number; views: number }[];
  recent_applications: Application[];
  upcoming_interviews: Interview[];
}

export function CandidateDashboardPage() {
  const { user } = useAuthStore();
  const [overview, setOverview] = useState<CandidateOverview | null>(null);
  const [savedJobs, setSavedJobs] = useState<{ id: number; job_detail: Job }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/dashboard/overview/"), api.get("/jobs/saved/")])
      .then(([ovRes, savedRes]) => {
        setOverview(ovRes.data);
        setSavedJobs(savedRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <DashboardSkeleton />
      </div>
    );
  }

  const kpis = overview?.kpis || {
    total_applications: 0,
    shortlisted: 0,
    interviews_scheduled: 0,
    saved_jobs: 0,
    profile_completion: 40,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="hf-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-hf-accent mb-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Candidate Command Center
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-hf-text">
            Welcome back, {user?.first_name || user?.full_name}
          </h1>
          <p className="text-sm text-hf-muted mt-1">
            {user?.candidate_profile?.headline || "Track your applications, interviews, and career momentum."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="px-4 py-3 rounded-2xl bg-hf-surfaceAlt/80 border border-hf-border min-w-[200px]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-hf-muted">Profile Strength</span>
              <span className="font-bold text-hf-accent">{kpis.profile_completion}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-400/20 overflow-hidden">
              <div
                className="h-full hf-gradient-bg rounded-full transition-all duration-700"
                style={{ width: `${kpis.profile_completion}%` }}
              />
            </div>
          </div>

          <Link
            to="/profile"
            className="px-4 py-2.5 rounded-xl border border-hf-border text-xs font-bold text-hf-text hover:bg-hf-surfaceAlt inline-flex items-center gap-1.5"
          >
            <UserCheck className="w-4 h-4 text-hf-accent" /> Update Profile
          </Link>
          <Link
            to="/jobs"
            className="px-5 py-2.5 rounded-xl hf-gradient-bg text-white text-xs font-bold shadow-glow inline-flex items-center gap-1.5"
          >
            Explore Jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Applied Roles",
            value: kpis.total_applications,
            sub: "Active submissions",
            icon: ClipboardList,
            color: "text-indigo-500",
          },
          {
            label: "Shortlisted & Active",
            value: kpis.shortlisted,
            sub: "High-match progression",
            icon: CheckCircle2,
            color: "text-emerald-500",
          },
          {
            label: "Upcoming Interviews",
            value: kpis.interviews_scheduled,
            sub: "Confirmed calendar slots",
            icon: Calendar,
            color: "text-violet-500",
          },
          {
            label: "Saved Opportunities",
            value: kpis.saved_jobs,
            sub: "Bookmarked for review",
            icon: Bookmark,
            color: "text-sky-500",
          },
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="hf-card rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-hf-muted">{card.label}</span>
                <Icon className={`w-4.5 h-4.5 ${card.color}`} />
              </div>
              <p className="font-display text-3xl font-extrabold text-hf-text mt-2">
                <AnimatedCounter value={card.value} />
              </p>
              <p className="text-[11px] text-hf-muted mt-1">{card.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 hf-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-hf-text">
                Profile Views & Application Activity
              </h2>
              <p className="text-xs text-hf-muted">Weekly recruiter visibility & outreach momentum</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={overview?.activity_series || []}>
                <defs>
                  <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(15, 23, 42, 0.92)",
                    border: "1px solid rgba(148, 163, 184, 0.2)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  name="Profile Views"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#viewsGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 hf-card rounded-2xl p-6">
          <h2 className="font-display text-base font-bold text-hf-text">Pipeline Breakdown</h2>
          <p className="text-xs text-hf-muted mb-4">Applications by current review stage</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview?.pipeline_chart || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(15, 23, 42, 0.92)",
                    border: "1px solid rgba(148, 163, 184, 0.2)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="value" name="Count" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Applications, Interviews, Saved Jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 hf-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-hf-text">Recent Applications</h2>
            <Link to="/applications" className="text-xs font-bold text-hf-accent hover:underline">
              Open Tracker →
            </Link>
          </div>
          <div className="space-y-3">
            {(overview?.recent_applications || []).length === 0 ? (
              <p className="text-xs text-hf-muted py-6 text-center">
                No applications yet. Discover roles and submit your first application!
              </p>
            ) : (
              overview?.recent_applications.map((app) => {
                const badge = STATUS_COLORS[app.status];
                return (
                  <div
                    key={app.id}
                    className="p-3.5 rounded-2xl border border-hf-border bg-hf-surfaceAlt/40 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CompanyLogo
                        initials={app.job_detail.company_detail?.logo_initials || "HF"}
                        color={app.job_detail.company_detail?.logo_color || "#6366f1"}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/jobs/${app.job}`}
                          className="text-sm font-bold text-hf-text hover:text-hf-accent truncate block"
                        >
                          {app.job_detail.title}
                        </Link>
                        <p className="text-xs text-hf-muted truncate">
                          {app.job_detail.company_name} · Applied {formatRelativeDate(app.applied_at)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      {app.status}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="hf-card rounded-2xl p-6 space-y-3.5">
            <h2 className="font-display text-base font-bold text-hf-text flex items-center gap-2">
              <Video className="w-4 h-4 text-hf-accent" /> Interview Schedule
            </h2>
            {(overview?.upcoming_interviews || []).length === 0 ? (
              <p className="text-xs text-hf-muted py-4">No interviews scheduled yet.</p>
            ) : (
              overview?.upcoming_interviews.map((iv) => (
                <div
                  key={iv.id}
                  className="p-3.5 rounded-2xl border border-hf-border bg-hf-surfaceAlt/50 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-hf-text">{iv.job_title}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-500/15 text-violet-400">
                      {iv.interview_type}
                    </span>
                  </div>
                  <p className="text-xs text-hf-muted">
                    {iv.company_name} · {new Date(iv.scheduled_at).toLocaleString()}
                  </p>
                  {iv.meeting_link && (
                    <a
                      href={iv.meeting_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-hf-accent hover:underline"
                    >
                      Join Room <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="hf-card rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-hf-text flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-sky-500" /> Saved Roles
              </h2>
              <Link to="/jobs" className="text-xs font-semibold text-hf-accent hover:underline">
                Browse more
              </Link>
            </div>
            {savedJobs.length === 0 ? (
              <p className="text-xs text-hf-muted">Bookmark jobs while browsing to save them here.</p>
            ) : (
              savedJobs.slice(0, 3).map((s) => (
                <Link
                  key={s.id}
                  to={`/jobs/${s.job_detail.id}`}
                  className="block p-3 rounded-xl border border-hf-border hover:border-hf-accent/40 transition-colors"
                >
                  <p className="text-xs font-bold text-hf-text truncate">{s.job_detail.title}</p>
                  <p className="text-[11px] text-hf-muted">
                    {s.job_detail.company_name} · {s.job_detail.work_mode}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
