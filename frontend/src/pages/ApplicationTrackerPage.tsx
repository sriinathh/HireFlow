import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import api from "../lib/api";
import { formatRelativeDate, formatSalary, STATUS_COLORS } from "../lib/format";
import { useToastStore } from "../store/toastStore";
import type { Application, ApplicationStatus } from "../types";
import { CompanyLogo } from "../components/ui/CompanyLogo";
import { EmptyState } from "../components/ui/EmptyState";

const STAGES: ApplicationStatus[] = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

export function ApplicationTrackerPage() {
  const pushToast = useToastStore((s) => s.push);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"timeline" | "kanban">("timeline");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    api
      .get("/applications/my/")
      .then(({ data }) => {
        setApplications(data);
        if (data[0]) setSelectedId(data[0].id);
      })
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = applications.filter((app) => {
    const matchesStatus = statusFilter === "All" || app.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      app.job_detail.title.toLowerCase().includes(q) ||
      app.job_detail.company_name.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const selected = filtered.find((a) => a.id === selectedId) || filtered[0] || null;

  const handleWithdraw = async (appId: number) => {
    try {
      await api.delete(`/applications/${appId}/`);
      setApplications((prev) => prev.filter((a) => a.id !== appId));
      pushToast({ type: "info", title: "Application withdrawn" });
    } catch {
      pushToast({ type: "error", title: "Could not withdraw application" });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-hf-text">
            Application Tracker
          </h1>
          <p className="text-sm text-hf-muted mt-1">
            Monitor every stage from submission to interview and final offer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-hf-border bg-hf-surface">
            <Search className="w-4 h-4 text-hf-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter role or company..."
              className="bg-transparent text-xs text-hf-text focus:outline-none w-44"
            />
          </div>

          <div className="flex rounded-xl border border-hf-border bg-hf-surface p-1">
            <button
              onClick={() => setViewMode("timeline")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                viewMode === "timeline"
                  ? "hf-gradient-bg text-white"
                  : "text-hf-muted hover:text-hf-text"
              }`}
            >
              <List className="w-3.5 h-3.5" /> Timeline
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                viewMode === "kanban"
                  ? "hf-gradient-bg text-white"
                  : "text-hf-muted hover:text-hf-text"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Pipeline
            </button>
          </div>
        </div>
      </div>

      {/* Stage Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {["All", ...STAGES].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
              statusFilter === st
                ? "border-hf-accent bg-hf-accentSoft text-hf-accent"
                : "border-hf-border bg-hf-surface text-hf-muted hover:text-hf-text"
            }`}
          >
            {st} (
            {st === "All"
              ? applications.length
              : applications.filter((a) => a.status === st).length}
            )
          </button>
        ))}
      </div>

      {loading ? (
        <div className="hf-card rounded-3xl h-72 hf-skeleton" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications match this filter"
          description="Submit an application from Job Discovery or clear your status filters to view your active pipeline."
          actionLabel="Explore Open Roles"
          onAction={() => (window.location.href = "/jobs")}
        />
      ) : viewMode === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {STAGES.map((stage) => {
            const stageApps = filtered.filter((a) => a.status === stage);
            const badge = STATUS_COLORS[stage];
            return (
              <div key={stage} className="hf-card rounded-2xl p-3.5 space-y-3 min-h-[260px]">
                <div className="flex items-center justify-between pb-2 border-b border-hf-border">
                  <span className={`text-xs font-bold ${badge.text}`}>{stage}</span>
                  <span className="text-[11px] font-bold text-hf-muted">{stageApps.length}</span>
                </div>
                <div className="space-y-2.5">
                  {stageApps.map((app) => (
                    <motion.div
                      key={app.id}
                      whileHover={{ y: -2 }}
                      onClick={() => {
                        setSelectedId(app.id);
                        setViewMode("timeline");
                      }}
                      className="p-3 rounded-xl border border-hf-border bg-hf-surfaceAlt/60 cursor-pointer hover:border-hf-accent/50"
                    >
                      <p className="text-xs font-bold text-hf-text line-clamp-2">
                        {app.job_detail.title}
                      </p>
                      <p className="text-[11px] text-hf-muted mt-1">{app.job_detail.company_name}</p>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-hf-border text-[10px] text-hf-muted">
                        <span>{app.match_score}% match</span>
                        <span>{formatRelativeDate(app.applied_at)}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left list */}
          <div className="lg:col-span-5 space-y-3">
            {filtered.map((app) => {
              const badge = STATUS_COLORS[app.status];
              const isActive = selected?.id === app.id;
              return (
                <button
                  key={app.id}
                  onClick={() => setSelectedId(app.id)}
                  className={`w-full text-left hf-card rounded-2xl p-4 transition-all ${
                    isActive
                      ? "border-hf-accent ring-2 ring-hf-accent/25"
                      : "hover:border-hf-accent/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <CompanyLogo
                        initials={app.job_detail.company_detail?.logo_initials || "HF"}
                        color={app.job_detail.company_detail?.logo_color || "#6366f1"}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-hf-text truncate">
                          {app.job_detail.title}
                        </p>
                        <p className="text-xs text-hf-muted">
                          {app.job_detail.company_name} · {app.job_detail.work_mode}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-hf-muted mt-3 pt-2.5 border-t border-hf-border">
                    <span className="inline-flex items-center gap-1 text-hf-accent font-semibold">
                      <Sparkles className="w-3 h-3" /> {app.match_score}% Skill Match
                    </span>
                    <span>Applied {formatRelativeDate(app.applied_at)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Animated Timeline */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {selected && (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="hf-card rounded-3xl p-6 sm:p-7 space-y-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-hf-border">
                    <div>
                      <p className="text-xs font-bold text-hf-accent">
                        {selected.job_detail.company_name}
                      </p>
                      <h2 className="font-display text-xl font-extrabold text-hf-text mt-0.5">
                        {selected.job_detail.title}
                      </h2>
                      <p className="text-xs text-hf-muted mt-1">
                        {formatSalary(
                          selected.job_detail.salary_min,
                          selected.job_detail.salary_max
                        )}{" "}
                        · {selected.job_detail.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/jobs/${selected.job}`}
                        className="px-4 py-2 rounded-xl border border-hf-border text-xs font-bold text-hf-text hover:bg-hf-surfaceAlt"
                      >
                        View Job Posting
                      </Link>
                      {selected.status !== "Selected" && (
                        <button
                          onClick={() => handleWithdraw(selected.id)}
                          className="px-3 py-2 rounded-xl border border-rose-500/30 text-rose-500 text-xs font-bold hover:bg-rose-500/10 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Withdraw
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Scheduled Interviews */}
                  {selected.interviews?.length > 0 && (
                    <div className="p-4 rounded-2xl bg-violet-500/10 border border-violet-500/25 space-y-2">
                      <p className="text-xs font-bold text-violet-400 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" /> Scheduled Interview
                      </p>
                      {selected.interviews.map((iv) => (
                        <div key={iv.id} className="text-xs text-hf-text space-y-1">
                          <p className="font-semibold">
                            {iv.interview_type} Interview ·{" "}
                            {new Date(iv.scheduled_at).toLocaleString()} ({iv.duration_minutes}m)
                          </p>
                          {iv.notes && <p className="text-hf-muted">{iv.notes}</p>}
                          {iv.meeting_link && (
                            <a
                              href={iv.meeting_link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-hf-accent font-bold hover:underline"
                            >
                              Join Meeting Link <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Timeline Steps */}
                  <div>
                    <h3 className="font-display text-sm font-bold text-hf-text mb-4">
                      Application Timeline
                    </h3>
                    <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-hf-border">
                      {(selected.timeline || []).map((entry, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.06 }}
                          className="relative"
                        >
                          <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full hf-gradient-bg flex items-center justify-center text-white shadow">
                            <CheckCircle2 className="w-3 h-3" />
                          </div>
                          <div className="p-3.5 rounded-2xl bg-hf-surfaceAlt/60 border border-hf-border">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-hf-text">{entry.status}</span>
                              <span className="text-[11px] text-hf-muted inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(entry.timestamp).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="text-xs text-hf-muted mt-1">{entry.note}</p>
                            <p className="text-[10px] text-hf-muted mt-1">Updated by {entry.actor}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
