import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  Clock,
  Flame,
  GitCompare,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { formatRelativeDate, formatSalary } from "../../lib/format";
import { useAuthStore } from "../../store/authStore";
import { useThemeStore } from "../../store/themeStore";
import type { Job } from "../../types";
import { CompanyLogo } from "../ui/CompanyLogo";

interface Props {
  job: Job;
  index?: number;
  selected?: boolean;
  isComparing?: boolean;
  onSelect?: (job: Job) => void;
  onToggleCompare?: (job: Job) => void;
  onToggleSave?: (jobId: number) => void;
  onQuickApply?: (job: Job) => void;
}

export function JobCard({
  job,
  index = 0,
  selected = false,
  isComparing = false,
  onSelect,
  onToggleCompare,
  onToggleSave,
  onQuickApply,
}: Props) {
  const { compactDensity } = useThemeStore();
  const { user } = useAuthStore();

  const candidateSkillSet = new Set(
    (user?.candidate_profile?.skills || []).map((s) => s.name.toLowerCase())
  );
  const matchedCount =
    user?.role === "candidate" && candidateSkillSet.size > 0
      ? (job.skills || []).filter((s) => candidateSkillSet.has(s.toLowerCase())).length
      : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.25) }}
      whileHover={{ y: -3 }}
      onClick={() => onSelect?.(job)}
      className={`hf-card rounded-2xl transition-all group flex flex-col justify-between ${
        onSelect ? "cursor-pointer" : ""
      } ${
        selected
          ? "border-hf-accent ring-2 ring-hf-accent/25"
          : "hover:border-hf-accent/40"
      } ${compactDensity ? "p-4" : "p-5"}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyLogo
              initials={job.company_detail?.logo_initials || job.company_name.slice(0, 2)}
              color={job.company_detail?.logo_color || "#6366f1"}
              size={compactDensity ? "sm" : "md"}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-hf-muted truncate">
                  {job.company_name}
                </span>
                {job.company_detail?.is_verified && (
                  <BadgeCheck className="w-3.5 h-3.5 text-hf-accent shrink-0" />
                )}
                {job.is_trending && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-500">
                    <Flame className="w-3 h-3" /> Trending
                  </span>
                )}
              </div>
              <Link
                to={`/jobs/${job.id}`}
                className="font-display text-base font-bold text-hf-text group-hover:text-hf-accent transition-colors line-clamp-1 mt-0.5 block"
              >
                {job.title}
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleCompare && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCompare(job);
                }}
                title="Compare job"
                className={`p-2 rounded-xl border transition-all shrink-0 ${
                  isComparing
                    ? "border-hf-accent bg-hf-accentSoft text-hf-accent"
                    : "border-hf-border text-hf-muted hover:text-hf-text hover:border-hf-accent/40"
                }`}
                aria-label="Compare job"
              >
                <GitCompare className="w-4 h-4" />
              </button>
            )}
            {onToggleSave && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(job.id);
                }}
                className={`p-2 rounded-xl border transition-all shrink-0 ${
                  job.is_saved
                    ? "border-hf-accent bg-hf-accentSoft text-hf-accent"
                    : "border-hf-border text-hf-muted hover:text-hf-text hover:border-hf-accent/40"
                }`}
                aria-label={job.is_saved ? "Remove from saved jobs" : "Save job"}
              >
                <Bookmark className={`w-4 h-4 ${job.is_saved ? "fill-current" : ""}`} />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-3.5 text-xs text-hf-muted">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-hf-surfaceAlt border border-hf-border">
            <MapPin className="w-3.5 h-3.5 text-hf-accent" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-hf-surfaceAlt border border-hf-border">
            <Briefcase className="w-3.5 h-3.5 text-hf-accentTwo" />
            {job.work_mode} · {job.employment_type}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-hf-surfaceAlt border border-hf-border">
            <Clock className="w-3.5 h-3.5" />
            {formatRelativeDate(job.created_at)}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3.5">
          {matchedCount > 0 && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-500">
              {matchedCount}/{(job.skills || []).length} skill match
            </span>
          )}
          {(job.skills || []).slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-hf-accentSoft text-hf-accent"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-hf-border">
        <div>
          <p className="text-[11px] text-hf-muted font-medium">Compensation</p>
          <p className="font-display text-sm font-bold text-hf-text">
            {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
            <span className="text-xs font-normal text-hf-muted"> /yr</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/jobs/${job.id}`}
            className="px-3 py-2 rounded-xl border border-hf-border text-xs font-semibold text-hf-text hover:bg-hf-surfaceAlt transition-colors inline-flex items-center gap-1"
          >
            Details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          {onQuickApply && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuickApply(job);
              }}
              disabled={job.has_applied}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                job.has_applied
                  ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 cursor-default"
                  : "hf-gradient-bg text-white shadow-glow hover:opacity-95"
              }`}
            >
              {job.has_applied ? "Applied" : "Quick Apply"}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
