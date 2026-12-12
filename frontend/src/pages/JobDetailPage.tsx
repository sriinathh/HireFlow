import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  Eye,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import api from "../lib/api";
import { formatRelativeDate, formatSalary } from "../lib/format";
import { useAuthStore } from "../store/authStore";
import { useToastStore } from "../store/toastStore";
import type { Job } from "../types";
import { ApplyModal } from "../components/jobs/ApplyModal";
import { JobCard } from "../components/jobs/JobCard";
import { CompanyLogo } from "../components/ui/CompanyLogo";
import { DashboardSkeleton } from "../components/ui/Skeletons";

export function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyTarget, setApplyTarget] = useState<Job | null>(null);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/jobs/${id}/`)
      .then(({ data }) => setJob(data))
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggleSave = async (jobId: number) => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const { data } = await api.post(`/jobs/${jobId}/save/`);
      if (job && job.id === jobId) {
        setJob({ ...job, is_saved: data.saved });
      }
      pushToast({
        type: "info",
        title: data.saved ? "Saved job" : "Removed from saved",
      });
    } catch {
      pushToast({ type: "error", title: "Could not update bookmark" });
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-hf-text">Job not found</h1>
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl hf-gradient-bg text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Job Discovery
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-hf-muted hover:text-hf-accent mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to all opportunities
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Job Content */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-8 space-y-6"
        >
          <div className="hf-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <CompanyLogo
                  initials={job.company_detail?.logo_initials || "HF"}
                  color={job.company_detail?.logo_color || "#6366f1"}
                  size="lg"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-hf-accent">{job.company_name}</span>
                    {job.company_detail?.is_verified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-hf-accentSoft text-hf-accent">
                        <BadgeCheck className="w-3.5 h-3.5" /> Verified
                      </span>
                    )}
                    <span className="text-xs text-hf-muted">
                      · Posted {formatRelativeDate(job.created_at)}
                    </span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-hf-text mt-1">
                    {job.title}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleToggleSave(job.id)}
                  className={`p-3 rounded-xl border transition-colors ${
                    job.is_saved
                      ? "border-hf-accent bg-hf-accentSoft text-hf-accent"
                      : "border-hf-border text-hf-muted hover:text-hf-text"
                  }`}
                  aria-label="Save job"
                >
                  <Bookmark className={`w-4 h-4 ${job.is_saved ? "fill-current" : ""}`} />
                </button>
                <button
                  onClick={() => setApplyTarget(job)}
                  disabled={job.has_applied}
                  className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                    job.has_applied
                      ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
                      : "hf-gradient-bg text-white shadow-glow hover:opacity-95"
                  }`}
                >
                  {job.has_applied ? "Applied ✓" : "Apply Now"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-hf-border">
              <div className="p-3 rounded-2xl bg-hf-surfaceAlt/60 border border-hf-border">
                <p className="text-[11px] text-hf-muted flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-500" /> Salary Range
                </p>
                <p className="font-display text-sm font-bold text-hf-text mt-1">
                  {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-hf-surfaceAlt/60 border border-hf-border">
                <p className="text-[11px] text-hf-muted flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-hf-accent" /> Location
                </p>
                <p className="font-display text-sm font-bold text-hf-text mt-1 truncate">
                  {job.location}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-hf-surfaceAlt/60 border border-hf-border">
                <p className="text-[11px] text-hf-muted flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-hf-accentTwo" /> Work Mode
                </p>
                <p className="font-display text-sm font-bold text-hf-text mt-1">
                  {job.work_mode} · {job.employment_type}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-hf-surfaceAlt/60 border border-hf-border">
                <p className="text-[11px] text-hf-muted flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" /> Deadline
                </p>
                <p className="font-display text-sm font-bold text-hf-text mt-1">
                  {job.deadline || "Rolling"}
                </p>
              </div>
            </div>
          </div>

          <div className="hf-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-hf-text mb-2.5">
                About the Role
              </h2>
              <p className="text-sm text-hf-muted leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {job.responsibilities?.length > 0 && (
              <div>
                <h2 className="font-display text-lg font-bold text-hf-text mb-3">
                  Key Responsibilities
                </h2>
                <ul className="space-y-2.5">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-hf-muted">
                      <CheckCircle2 className="w-4 h-4 text-hf-accent mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.qualifications?.length > 0 && (
              <div>
                <h2 className="font-display text-lg font-bold text-hf-text mb-3">
                  Required Qualifications
                </h2>
                <ul className="space-y-2.5">
                  {job.qualifications.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-hf-muted">
                      <Sparkles className="w-4 h-4 text-hf-accentTwo mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h2 className="font-display text-lg font-bold text-hf-text mb-3">
                Required Skills
              </h2>
              {(() => {
                const candidateSet = new Set(
                  (user?.candidate_profile?.skills || []).map((s) => s.name.toLowerCase())
                );
                const jobSkills = job.skills || [];
                const matched = jobSkills.filter((s) => candidateSet.has(s.toLowerCase()));
                const matchPct =
                  jobSkills.length > 0 && candidateSet.size > 0
                    ? Math.round((matched.length / jobSkills.length) * 100)
                    : null;

                return (
                  <div className="space-y-3">
                    {matchPct !== null && user?.role === "candidate" && (
                      <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
                        <span className="text-xs font-bold text-emerald-500">
                          Profile Skill Match: {matched.length} of {jobSkills.length} required skills
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-extrabold">
                          {matchPct}%
                        </span>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {jobSkills.map((skill) => {
                        const isMatched = candidateSet.has(skill.toLowerCase());
                        return (
                          <span
                            key={skill}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
                              isMatched
                                ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
                                : "bg-hf-accentSoft text-hf-accent"
                            }`}
                          >
                            {isMatched && <CheckCircle2 className="w-3.5 h-3.5" />}
                            {skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>

            {job.benefits?.length > 0 && (
              <div>
                <h2 className="font-display text-lg font-bold text-hf-text mb-3">
                  Benefits & Perks
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {job.benefits.map((b) => (
                    <div
                      key={b}
                      className="px-3.5 py-2.5 rounded-xl bg-hf-surfaceAlt/60 border border-hf-border text-xs font-semibold text-hf-text"
                    >
                      {b}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Sidebar Company Card & Stats */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="hf-card rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-hf-text flex items-center gap-2">
              <Building2 className="w-4 h-4 text-hf-accent" /> Company Profile
            </h3>
            <div className="flex items-center gap-3">
              <CompanyLogo
                initials={job.company_detail?.logo_initials || "HF"}
                color={job.company_detail?.logo_color || "#6366f1"}
              />
              <div>
                <p className="font-display font-bold text-sm text-hf-text">{job.company_name}</p>
                <p className="text-xs text-hf-muted">{job.company_detail?.industry}</p>
              </div>
            </div>
            <p className="text-xs text-hf-muted leading-relaxed">
              {job.company_detail?.description || job.company_detail?.tagline}
            </p>
            <div className="space-y-2 pt-2 border-t border-hf-border text-xs text-hf-muted">
              <div className="flex justify-between">
                <span>Team Size</span>
                <span className="font-semibold text-hf-text">{job.company_detail?.size}</span>
              </div>
              <div className="flex justify-between">
                <span>Headquarters</span>
                <span className="font-semibold text-hf-text">{job.company_detail?.location}</span>
              </div>
              <div className="flex justify-between">
                <span>Founded</span>
                <span className="font-semibold text-hf-text">
                  {job.company_detail?.founded_year}
                </span>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Link
                to={`/jobs?company=${job.company}`}
                className="flex-1 text-center py-2.5 rounded-xl border border-hf-border text-xs font-semibold text-hf-text hover:bg-hf-surfaceAlt"
              >
                All Open Roles ({job.company_detail?.open_jobs_count})
              </Link>
              {job.company_detail?.website && (
                <a
                  href={job.company_detail.website}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl border border-hf-border text-hf-muted hover:text-hf-accent"
                  aria-label="Company website"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div className="hf-card rounded-3xl p-6 space-y-3">
            <h3 className="font-display text-sm font-bold text-hf-text">Role Activity</h3>
            <div className="flex items-center justify-between text-xs">
              <span className="text-hf-muted flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-hf-accent" /> Total Views
              </span>
              <span className="font-bold text-hf-text">{job.views_count}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-hf-muted flex items-center gap-1.5">
                <Users className="w-4 h-4 text-hf-accentTwo" /> Applicants
              </span>
              <span className="font-bold text-hf-text">{job.applicants_count}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-hf-muted flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-500" /> Experience Level
              </span>
              <span className="font-bold text-hf-text">{job.experience_level}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Jobs */}
      {job.similar_jobs && job.similar_jobs.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-extrabold text-hf-text mb-5">
            Similar Opportunities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {job.similar_jobs.map((sim, idx) => (
              <JobCard
                key={sim.id}
                job={sim}
                index={idx}
                onToggleSave={handleToggleSave}
                onQuickApply={(selected) => setApplyTarget(selected)}
              />
            ))}
          </div>
        </section>
      )}

      <ApplyModal
        job={applyTarget}
        onClose={() => setApplyTarget(null)}
        onSuccess={(jobId) => {
          if (job.id === jobId) setJob({ ...job, has_applied: true });
        }}
      />
    </div>
  );
}
