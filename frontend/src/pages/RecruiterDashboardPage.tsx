import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Video,
  X,
} from "lucide-react";
import api from "../lib/api";
import { extractApiError, formatRelativeDate, formatSalary, STATUS_COLORS } from "../lib/format";
import { useToastStore } from "../store/toastStore";
import type { Application, ApplicationStatus, Company, Interview, Job } from "../types";
import { AnimatedCounter } from "../components/ui/AnimatedCounter";
import { DashboardSkeleton } from "../components/ui/Skeletons";

interface RecruiterOverview {
  kpis: {
    active_jobs: number;
    total_jobs: number;
    total_applicants: number;
    shortlisted: number;
    interviews_scheduled: number;
    hires: number;
  };
  funnel_chart: { stage: string; count: number }[];
  velocity_series: { day: string; applicants: number; shortlisted: number }[];
}

const APP_STATUSES: ApplicationStatus[] = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

export function RecruiterDashboardPage() {
  const pushToast = useToastStore((s) => s.push);
  const [tab, setTab] = useState<"overview" | "jobs" | "applicants" | "interviews">("overview");
  const [overview, setOverview] = useState<RecruiterOverview | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  const [filterJobId, setFilterJobId] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [inspectApp, setInspectApp] = useState<Application | null>(null);
  const [scheduleApp, setScheduleApp] = useState<Application | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState<number | null>(null);

  // Post Job form state
  const [jobForm, setJobForm] = useState({
    title: "",
    company: "",
    category: "Engineering",
    location: "Remote",
    work_mode: "Remote",
    employment_type: "Full-time",
    experience_level: "Senior",
    salary_min: 140000,
    salary_max: 190000,
    skills: "React, TypeScript, Python, Django",
    description: "",
  });

  // Schedule Interview form state
  const [ivForm, setIvForm] = useState({
    scheduled_at: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 16),
    duration_minutes: 45,
    interview_type: "Video",
    meeting_link: "https://meet.hireflow.io/interview-panel",
    notes: "Technical & team fit conversation.",
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ovRes, jobsRes, appsRes, ivRes, compRes] = await Promise.all([
        api.get("/dashboard/overview/"),
        api.get("/recruiter/jobs/"),
        api.get("/recruiter/applicants/"),
        api.get("/interviews/"),
        api.get("/companies/"),
      ]);
      setOverview(ovRes.data);
      setJobs(jobsRes.data);
      setApplicants(appsRes.data);
      setInterviews(ivRes.data);
      setCompanies(compRes.data);
      if (compRes.data[0] && !jobForm.company) {
        setJobForm((prev) => ({ ...prev, company: String(compRes.data[0].id) }));
      }
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleStatusChange = async (appId: number, status: ApplicationStatus) => {
    try {
      const { data } = await api.patch(`/applications/${appId}/status/`, {
        status,
        note: `Recruiter moved candidate to ${status}.`,
      });
      setApplicants((prev) => prev.map((a) => (a.id === appId ? data : a)));
      if (inspectApp?.id === appId) setInspectApp(data);
      pushToast({ type: "success", title: `Candidate marked as ${status}` });
    } catch (err) {
      pushToast({ type: "error", title: "Update failed", description: extractApiError(err) });
    }
  };

  const handleCreateOrUpdateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...jobForm,
      company: Number(jobForm.company) || companies[0]?.id,
      salary_min: Number(jobForm.salary_min),
      salary_max: Number(jobForm.salary_max),
      skills: jobForm.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      responsibilities: [
        "Own end-to-end delivery of high-impact product features.",
        "Collaborate closely across engineering, product, and design.",
      ],
      qualifications: [
        "Proven production experience with modern web & backend stacks.",
      ],
    };
    try {
      if (editingJobId) {
        const { data } = await api.patch(`/jobs/${editingJobId}/`, payload);
        setJobs((prev) => prev.map((j) => (j.id === editingJobId ? data : j)));
        pushToast({ type: "success", title: "Job listing updated!", description: data.title });
      } else {
        const { data } = await api.post("/jobs/create/", payload);
        setJobs((prev) => [data, ...prev]);
        pushToast({ type: "success", title: "Job listing published!", description: data.title });
      }
      setShowPostModal(false);
      setEditingJobId(null);
      setJobForm((prev) => ({ ...prev, title: "", description: "" }));
    } catch (err) {
      pushToast({ type: "error", title: "Failed to save job", description: extractApiError(err) });
    }
  };

  const openEditJob = (job: Job) => {
    setEditingJobId(job.id);
    setJobForm({
      title: job.title,
      company: String(job.company),
      category: job.category,
      location: job.location,
      work_mode: job.work_mode,
      employment_type: job.employment_type,
      experience_level: job.experience_level,
      salary_min: job.salary_min,
      salary_max: job.salary_max,
      skills: (job.skills || []).join(", "),
      description: job.description,
    });
    setShowPostModal(true);
  };

  const handleDeleteJob = async (jobId: number) => {
    try {
      await api.delete(`/jobs/${jobId}/`);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      pushToast({ type: "info", title: "Job listing deleted" });
    } catch {
      pushToast({ type: "error", title: "Could not delete job" });
    }
  };

  const handleUpdateInterviewStatus = async (ivId: number, status: Interview["status"]) => {
    try {
      const { data } = await api.patch(`/interviews/${ivId}/`, { status });
      setInterviews((prev) => prev.map((i) => (i.id === ivId ? data : i)));
      pushToast({ type: "success", title: `Interview marked ${status}` });
    } catch {
      pushToast({ type: "error", title: "Could not update interview" });
    }
  };

  const handleToggleJobStatus = async (job: Job) => {
    const nextStatus = job.status === "active" ? "paused" : "active";
    try {
      const { data } = await api.patch(`/jobs/${job.id}/`, { status: nextStatus });
      setJobs((prev) => prev.map((j) => (j.id === job.id ? data : j)));
      pushToast({ type: "info", title: `Job ${nextStatus}` });
    } catch {
      pushToast({ type: "error", title: "Could not update job status" });
    }
  };

  const handleScheduleInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleApp) return;
    try {
      const { data } = await api.post("/interviews/", {
        application: scheduleApp.id,
        ...ivForm,
        scheduled_at: new Date(ivForm.scheduled_at).toISOString(),
      });
      setInterviews((prev) => [data, ...prev]);
      setScheduleApp(null);
      await loadAll();
      pushToast({
        type: "success",
        title: "Interview scheduled",
        description: `Invite sent to ${scheduleApp.candidate_detail.full_name}`,
      });
    } catch (err) {
      pushToast({ type: "error", title: "Schedule failed", description: extractApiError(err) });
    }
  };

  const filteredApplicants = applicants.filter((a) => {
    if (filterJobId && String(a.job) !== filterJobId) return false;
    if (filterStatus !== "All" && a.status !== filterStatus) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="hf-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-hf-accent mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Recruiter ATS & Hiring Workspace
          </span>
          <h1 className="font-display text-3xl font-extrabold text-hf-text">
            Talent Pipeline & Listings
          </h1>
          <p className="text-sm text-hf-muted mt-1">
            Publish opportunities, review resumes, shortlist top matches, and coordinate interviews.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingJobId(null);
            setJobForm((prev) => ({ ...prev, title: "", description: "" }));
            setShowPostModal(true);
          }}
          className="px-5 py-3 rounded-xl hf-gradient-bg text-white text-xs font-bold shadow-glow inline-flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> Post New Job
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "overview", label: "Overview & Analytics" },
          { id: "applicants", label: `Applicants (${applicants.length})` },
          { id: "jobs", label: `My Job Listings (${jobs.length})` },
          { id: "interviews", label: `Interview Calendar (${interviews.length})` },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              tab === item.id
                ? "hf-gradient-bg text-white border-transparent shadow-glow"
                : "border-hf-border bg-hf-surface text-hf-muted hover:text-hf-text"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Active Jobs", val: overview?.kpis.active_jobs || 0, icon: Briefcase },
              { label: "Total Applicants", val: overview?.kpis.total_applicants || 0, icon: Users },
              {
                label: "Shortlisted",
                val: overview?.kpis.shortlisted || 0,
                icon: CheckCircle2,
              },
              {
                label: "Interviews Scheduled",
                val: overview?.kpis.interviews_scheduled || 0,
                icon: Calendar,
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
                Hiring Funnel Stages
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview?.funnel_chart || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                    <XAxis dataKey="stage" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Candidates" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="hf-card rounded-2xl p-6">
              <h2 className="font-display text-base font-bold text-hf-text mb-4">
                Weekly Applicant Velocity
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={overview?.velocity_series || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="applicants"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                    />
                    <Line
                      type="monotone"
                      dataKey="shortlisted"
                      stroke="#10b981"
                      strokeWidth={2.5}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "applicants" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <select
              value={filterJobId}
              onChange={(e) => setFilterJobId(e.target.value)}
              className="rounded-xl border border-hf-border bg-hf-surface px-3.5 py-2 text-xs font-semibold text-hf-text"
            >
              <option value="">All Job Listings</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-xl border border-hf-border bg-hf-surface px-3.5 py-2 text-xs font-semibold text-hf-text"
            >
              <option value="All">All Stages</option>
              {APP_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredApplicants.map((app) => {
              const badge = STATUS_COLORS[app.status];
              return (
                <div
                  key={app.id}
                  className="hf-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-base font-bold text-hf-text">
                        {app.candidate_detail.full_name}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        {app.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/12 text-emerald-500">
                        {app.match_score}% Match
                      </span>
                    </div>
                    <p className="text-xs text-hf-muted">
                      Applied for <strong className="text-hf-text">{app.job_detail.title}</strong> ·{" "}
                      {formatRelativeDate(app.applied_at)}
                    </p>
                    <p className="text-xs text-hf-muted">
                      {app.candidate_detail.candidate_profile?.headline || app.candidate_detail.email}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setInspectApp(app)}
                      className="px-3 py-2 rounded-xl border border-hf-border text-xs font-semibold text-hf-text hover:bg-hf-surfaceAlt inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5 text-hf-accent" /> Profile & Resume
                    </button>
                    <button
                      onClick={() => setScheduleApp(app)}
                      className="px-3 py-2 rounded-xl border border-hf-border text-xs font-semibold text-hf-text hover:bg-hf-surfaceAlt inline-flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5 text-violet-500" /> Schedule Interview
                    </button>
                    <select
                      value={app.status}
                      onChange={(e) =>
                        handleStatusChange(app.id, e.target.value as ApplicationStatus)
                      }
                      aria-label="Update applicant status"
                      className="rounded-xl border border-hf-accent/40 bg-hf-accentSoft px-3 py-2 text-xs font-bold text-hf-accent focus:outline-none"
                    >
                      {APP_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "jobs" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <div key={job.id} className="hf-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-hf-text">{job.title}</h3>
                    <p className="text-xs text-hf-muted mt-0.5">
                      {job.company_name} · {job.work_mode} ·{" "}
                      {formatSalary(job.salary_min, job.salary_max)}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                      job.status === "active"
                        ? "bg-emerald-500/15 text-emerald-500"
                        : "bg-amber-500/15 text-amber-500"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs text-hf-muted">
                  <span>{job.applicants_count} applicants</span>
                  <span>{job.views_count} views</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-hf-border">
                <button
                  onClick={() => {
                    setFilterJobId(String(job.id));
                    setTab("applicants");
                  }}
                  className="px-3.5 py-2 rounded-xl hf-gradient-bg text-white text-xs font-bold"
                >
                  View Applicants ({job.applicants_count})
                </button>
                <button
                  onClick={() => openEditJob(job)}
                  className="px-3 py-2 rounded-xl border border-hf-border text-xs font-semibold text-hf-text hover:bg-hf-surfaceAlt inline-flex items-center gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleToggleJobStatus(job)}
                  className="px-3 py-2 rounded-xl border border-hf-border text-xs font-semibold text-hf-text hover:bg-hf-surfaceAlt"
                >
                  {job.status === "active" ? "Pause" : "Activate"}
                </button>
                <button
                  onClick={() => handleDeleteJob(job.id)}
                  className="p-2 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10"
                  aria-label="Delete job listing"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "interviews" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {interviews.map((iv) => (
            <div key={iv.id} className="hf-card rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-400">
                  <Video className="w-4 h-4" /> {iv.interview_type}
                </span>
                <span className="text-[11px] font-semibold text-hf-muted">
                  {iv.duration_minutes} mins
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-hf-text">
                {iv.candidate_name}
              </h3>
              <p className="text-xs text-hf-muted">{iv.job_title}</p>
              <p className="text-xs font-semibold text-hf-text">
                {new Date(iv.scheduled_at).toLocaleString()}
              </p>
              {iv.notes && <p className="text-xs text-hf-muted">{iv.notes}</p>}
              <div className="flex items-center justify-between pt-2 border-t border-hf-border text-[11px]">
                <span className="font-bold text-hf-accent">{iv.status}</span>
                {iv.status === "Scheduled" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateInterviewStatus(iv.id, "Completed")}
                      className="text-emerald-500 font-bold hover:underline"
                    >
                      Mark Completed
                    </button>
                    <button
                      onClick={() => handleUpdateInterviewStatus(iv.id, "Cancelled")}
                      className="text-rose-500 font-bold hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Candidate Profile & Resume Preview Modal */}
      <AnimatePresence>
        {inspectApp && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInspectApp(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="hf-card relative z-10 w-full max-w-2xl rounded-3xl p-6 max-h-[85vh] overflow-y-auto space-y-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-hf-text">
                    {inspectApp.candidate_detail.full_name}
                  </h2>
                  <p className="text-xs text-hf-accent font-semibold">
                    {inspectApp.candidate_detail.candidate_profile?.headline}
                  </p>
                </div>
                <button
                  onClick={() => setInspectApp(null)}
                  className="p-2 rounded-xl text-hf-muted hover:text-hf-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {inspectApp.candidate_detail.candidate_profile?.bio && (
                <p className="text-sm text-hf-muted leading-relaxed">
                  {inspectApp.candidate_detail.candidate_profile.bio}
                </p>
              )}

              {inspectApp.cover_letter && (
                <div className="p-4 rounded-2xl bg-hf-surfaceAlt/60 border border-hf-border">
                  <p className="text-xs font-bold text-hf-text mb-1">Cover Note</p>
                  <p className="text-xs text-hf-muted">{inspectApp.cover_letter}</p>
                </div>
              )}

              {inspectApp.resume_detail && (
                <div className="p-4 rounded-2xl bg-hf-accentSoft/40 border border-hf-accent/30 space-y-1.5">
                  <p className="text-xs font-bold text-hf-accent flex items-center gap-1.5">
                    <FileText className="w-4 h-4" /> Resume: {inspectApp.resume_detail.file_name}
                  </p>
                  <p className="text-xs text-hf-text leading-relaxed">
                    {inspectApp.resume_detail.parsed_summary}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {(inspectApp.candidate_detail.candidate_profile?.skills || []).map((sk) => (
                  <span
                    key={sk.name}
                    className="px-2.5 py-1 rounded-lg bg-hf-surfaceAlt border border-hf-border text-xs font-semibold text-hf-text"
                  >
                    {sk.name} · {sk.level}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Schedule Interview Modal */}
      <AnimatePresence>
        {scheduleApp && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setScheduleApp(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleScheduleInterview}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="hf-card relative z-10 w-full max-w-md rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-hf-text">
                  Schedule Interview
                </h2>
                <button
                  type="button"
                  onClick={() => setScheduleApp(null)}
                  className="p-2 rounded-xl text-hf-muted"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-hf-muted">
                Candidate: <strong className="text-hf-text">{scheduleApp.candidate_detail.full_name}</strong>
              </p>
              <div>
                <label className="text-xs font-semibold text-hf-muted">Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={ivForm.scheduled_at}
                  onChange={(e) => setIvForm({ ...ivForm, scheduled_at: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-hf-muted">Format</label>
                  <select
                    value={ivForm.interview_type}
                    onChange={(e) => setIvForm({ ...ivForm, interview_type: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  >
                    <option value="Video">Video</option>
                    <option value="Technical">Technical</option>
                    <option value="Phone">Phone</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-hf-muted">Duration (min)</label>
                  <input
                    type="number"
                    value={ivForm.duration_minutes}
                    onChange={(e) =>
                      setIvForm({ ...ivForm, duration_minutes: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-hf-muted">Meeting Link</label>
                <input
                  value={ivForm.meeting_link}
                  onChange={(e) => setIvForm({ ...ivForm, meeting_link: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-hf-muted">Notes</label>
                <textarea
                  rows={2}
                  value={ivForm.notes}
                  onChange={(e) => setIvForm({ ...ivForm, notes: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl hf-gradient-bg text-white text-xs font-bold shadow-glow"
              >
                Send Interview Invite
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Post New Job Modal */}
      <AnimatePresence>
        {showPostModal && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPostModal(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleCreateOrUpdateJob}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="hf-card relative z-10 w-full max-w-xl rounded-3xl p-6 max-h-[88vh] overflow-y-auto space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-hf-text">
                  {editingJobId ? "Edit Job Listing" : "Publish New Job"}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="p-2 rounded-xl text-hf-muted"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-hf-muted">Job Title</label>
                  <input
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-sm text-hf-text"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-hf-muted">Company</label>
                  <select
                    value={jobForm.company}
                    onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-hf-muted">Category</label>
                  <select
                    value={jobForm.category}
                    onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Design">Design</option>
                    <option value="AI & Data">AI & Data</option>
                    <option value="Product">Product</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-hf-muted">Location</label>
                  <input
                    required
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-hf-muted">Work Mode</label>
                  <select
                    value={jobForm.work_mode}
                    onChange={(e) => setJobForm({ ...jobForm, work_mode: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-hf-muted">Salary Min ($)</label>
                  <input
                    type="number"
                    value={jobForm.salary_min}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, salary_min: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-hf-muted">Salary Max ($)</label>
                  <input
                    type="number"
                    value={jobForm.salary_max}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, salary_max: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-hf-muted">
                    Skills (comma-separated)
                  </label>
                  <input
                    value={jobForm.skills}
                    onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-hf-muted">Job Description</label>
                  <textarea
                    required
                    rows={4}
                    value={jobForm.description}
                    onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                    placeholder="Describe mission, team impact, and technical challenges..."
                    className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt px-3 py-2 text-xs text-hf-text"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl hf-gradient-bg text-white text-xs font-bold shadow-glow"
              >
                {editingJobId ? "Save Job Changes" : "Publish Job Listing"}
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
