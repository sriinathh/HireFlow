import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Filter,
  GitCompare,
  LayoutGrid,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import api from "../lib/api";
import { formatSalary } from "../lib/format";
import { useAuthStore } from "../store/authStore";
import { useToastStore } from "../store/toastStore";
import type { Company, Job } from "../types";
import { ApplyModal } from "../components/jobs/ApplyModal";
import { JobCard } from "../components/jobs/JobCard";
import { CompanyLogo } from "../components/ui/CompanyLogo";
import { EmptyState } from "../components/ui/EmptyState";
import { JobCardSkeleton } from "../components/ui/Skeletons";

const SALARY_FILTERS = [
  { label: "Any Salary", value: "" },
  { label: "$80k+", value: "80000" },
  { label: "$120k+", value: "120000" },
  { label: "$160k+", value: "160000" },
  { label: "$200k+", value: "200000" },
];

export function JobDiscoveryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [workMode, setWorkMode] = useState(searchParams.get("work_mode") || "All");
  const [employmentType, setEmploymentType] = useState("All");
  const [experienceLevel, setExperienceLevel] = useState("All");
  const [salaryMin, setSalaryMin] = useState("");
  const [companyId, setCompanyId] = useState(searchParams.get("company") || "");
  const [skillFilter, setSkillFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [applyTarget, setApplyTarget] = useState<Job | null>(null);
  const [layoutMode, setLayoutMode] = useState<"grid" | "split">("grid");
  const [previewJob, setPreviewJob] = useState<Job | null>(null);
  const [compareList, setCompareList] = useState<Job[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  useEffect(() => {
    api
      .get("/companies/")
      .then(({ data }) => setCompanies(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params: Record<string, string | number> = { page, sort };
        if (search.trim()) params.search = search.trim();
        if (location.trim()) params.location = location.trim();
        if (category !== "All") params.category = category;
        if (workMode !== "All") params.work_mode = workMode;
        if (employmentType !== "All") params.employment_type = employmentType;
        if (experienceLevel !== "All") params.experience_level = experienceLevel;
        if (salaryMin) params.salary_min = salaryMin;
        if (companyId) params.company = companyId;
        if (skillFilter.trim()) params.skill = skillFilter.trim();

        const { data } = await api.get("/jobs/", { params });
        if (Array.isArray(data)) {
          setJobs(data);
          setTotalCount(data.length);
          setHasNext(false);
          setHasPrev(false);
          if (data[0]) setPreviewJob(data[0]);
        } else {
          const list = data.results || [];
          setJobs(list);
          setTotalCount(data.count || 0);
          setHasNext(Boolean(data.next));
          setHasPrev(Boolean(data.previous));
          if (list[0]) setPreviewJob(list[0]);
        }
      } catch {
        setJobs([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [
    search,
    location,
    category,
    workMode,
    employmentType,
    experienceLevel,
    salaryMin,
    companyId,
    skillFilter,
    sort,
    page,
  ]);

  const resetFilters = () => {
    setSearch("");
    setLocation("");
    setCategory("All");
    setWorkMode("All");
    setEmploymentType("All");
    setExperienceLevel("All");
    setSalaryMin("");
    setCompanyId("");
    setSkillFilter("");
    setSort("newest");
    setPage(1);
    setSearchParams({});
  };

  const toggleCompare = (job: Job) => {
    setCompareList((prev) => {
      if (prev.some((j) => j.id === job.id)) {
        return prev.filter((j) => j.id !== job.id);
      }
      if (prev.length >= 3) {
        pushToast({ type: "info", title: "Compare up to 3 jobs at a time" });
        return prev;
      }
      return [...prev, job];
    });
  };

  const handleToggleSave = async (jobId: number) => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const { data } = await api.post(`/jobs/${jobId}/save/`);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, is_saved: data.saved } : j)));
      if (previewJob?.id === jobId) {
        setPreviewJob({ ...previewJob, is_saved: data.saved });
      }
      pushToast({
        type: "info",
        title: data.saved ? "Job saved" : "Removed from saved jobs",
      });
    } catch {
      pushToast({ type: "error", title: "Could not save job" });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header & Top Search */}
      <div className="mb-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-hf-text">
              Discover Opportunities
            </h1>
            <p className="text-sm text-hf-muted mt-1">
              Explore {totalCount} curated roles across verified engineering, design, AI, and product teams.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="flex rounded-xl border border-hf-border bg-hf-surface p-1">
              <button
                onClick={() => setLayoutMode("grid")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  layoutMode === "grid"
                    ? "hf-gradient-bg text-white"
                    : "text-hf-muted hover:text-hf-text"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Grid
              </button>
              <button
                onClick={() => setLayoutMode("split")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  layoutMode === "split"
                    ? "hf-gradient-bg text-white"
                    : "text-hf-muted hover:text-hf-text"
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" /> Split Preview
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 hf-card rounded-2xl p-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div className="md:col-span-5 flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-hf-surfaceAlt/60 border border-hf-border">
            <Search className="w-4 h-4 text-hf-accent shrink-0" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, company, or keyword..."
              className="w-full bg-transparent text-sm text-hf-text placeholder:text-hf-muted focus:outline-none"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-hf-surfaceAlt/60 border border-hf-border">
            <MapPin className="w-4 h-4 text-hf-accentTwo shrink-0" />
            <input
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              placeholder="Location (e.g. Remote, New York)..."
              className="w-full bg-transparent text-sm text-hf-text placeholder:text-hf-muted focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort jobs"
              className="w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs font-semibold text-hf-text focus:outline-none"
            >
              <option value="newest">Sort: Trending & Newest</option>
              <option value="salary_desc">Sort: Highest Salary</option>
              <option value="salary_asc">Sort: Lowest Salary</option>
              <option value="popular">Sort: Most Viewed</option>
            </select>
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden p-2.5 rounded-xl border border-hf-border bg-hf-surface text-hf-text"
              aria-label="Toggle filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 hf-card rounded-2xl p-5 space-y-5 ${
            showMobileFilters ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-bold text-hf-text flex items-center gap-2">
              <Filter className="w-4 h-4 text-hf-accent" /> Filters
            </span>
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-hf-accent hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hf-muted mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs font-medium text-hf-text"
            >
              <option value="All">All Categories</option>
              <option value="Engineering">Engineering</option>
              <option value="Design">Design</option>
              <option value="AI & Data">AI & Data</option>
              <option value="Product">Product</option>
              <option value="Marketing">Marketing</option>
              <option value="Operations">Operations</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hf-muted mb-2">
              Work Mode
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {["All", "Remote", "Hybrid", "On-site"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => {
                    setWorkMode(mode);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    workMode === mode
                      ? "border-hf-accent bg-hf-accentSoft text-hf-accent"
                      : "border-hf-border text-hf-muted hover:text-hf-text"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hf-muted mb-2">
              Minimum Salary
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SALARY_FILTERS.map((sf) => (
                <button
                  key={sf.label}
                  onClick={() => {
                    setSalaryMin(sf.value);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                    salaryMin === sf.value
                      ? "border-hf-accent bg-hf-accentSoft text-hf-accent"
                      : "border-hf-border text-hf-muted hover:text-hf-text"
                  }`}
                >
                  {sf.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hf-muted mb-2">
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => {
                setExperienceLevel(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs font-medium text-hf-text"
            >
              <option value="All">Any Experience</option>
              <option value="Entry">Entry Level</option>
              <option value="Mid">Mid Level</option>
              <option value="Senior">Senior</option>
              <option value="Lead">Lead / Staff</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hf-muted mb-2">
              Employment Type
            </label>
            <select
              value={employmentType}
              onChange={(e) => {
                setEmploymentType(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs font-medium text-hf-text"
            >
              <option value="All">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Contract">Contract</option>
              <option value="Part-time">Part-time</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hf-muted mb-2">
              Company
            </label>
            <select
              value={companyId}
              onChange={(e) => {
                setCompanyId(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs font-medium text-hf-text"
            >
              <option value="">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hf-muted mb-2">
              Skill Tag
            </label>
            <input
              value={skillFilter}
              onChange={(e) => {
                setSkillFilter(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. React, Python, Figma"
              className="w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs text-hf-text placeholder:text-hf-muted focus:outline-none focus:border-hf-accent"
            />
          </div>
        </aside>

        {/* Job Results Grid */}
        <div className="lg:col-span-9 space-y-5">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No matching jobs found"
              description="Try adjusting your salary threshold, location, or skill filters to uncover more opportunities."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              {layoutMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {jobs.map((job, idx) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      index={idx}
                      isComparing={compareList.some((c) => c.id === job.id)}
                      onToggleCompare={toggleCompare}
                      onToggleSave={handleToggleSave}
                      onQuickApply={(selected) => setApplyTarget(selected)}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  <div className="xl:col-span-5 space-y-3 max-h-[75vh] overflow-y-auto pr-1">
                    {jobs.map((job, idx) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        index={idx}
                        selected={previewJob?.id === job.id}
                        isComparing={compareList.some((c) => c.id === job.id)}
                        onSelect={(j) => setPreviewJob(j)}
                        onToggleCompare={toggleCompare}
                        onToggleSave={handleToggleSave}
                        onQuickApply={(selected) => setApplyTarget(selected)}
                      />
                    ))}
                  </div>

                  {previewJob && (
                    <div className="xl:col-span-7 hf-card rounded-3xl p-6 sticky top-20 space-y-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <CompanyLogo
                            initials={previewJob.company_detail?.logo_initials || "HF"}
                            color={previewJob.company_detail?.logo_color || "#6366f1"}
                            size="md"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-hf-accent">
                                {previewJob.company_name}
                              </span>
                              {previewJob.company_detail?.is_verified && (
                                <BadgeCheck className="w-3.5 h-3.5 text-hf-accent" />
                              )}
                            </div>
                            <h2 className="font-display text-xl font-extrabold text-hf-text mt-0.5">
                              {previewJob.title}
                            </h2>
                            <p className="text-xs text-hf-muted mt-0.5">
                              {previewJob.location} · {previewJob.work_mode} ·{" "}
                              {previewJob.employment_type}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleToggleSave(previewJob.id)}
                            className={`p-2.5 rounded-xl border ${
                              previewJob.is_saved
                                ? "border-hf-accent bg-hf-accentSoft text-hf-accent"
                                : "border-hf-border text-hf-muted"
                            }`}
                            aria-label="Save previewed job"
                          >
                            <Bookmark
                              className={`w-4 h-4 ${previewJob.is_saved ? "fill-current" : ""}`}
                            />
                          </button>
                          <button
                            onClick={() => setApplyTarget(previewJob)}
                            disabled={previewJob.has_applied}
                            className="px-4 py-2.5 rounded-xl hf-gradient-bg text-white text-xs font-bold shadow-glow disabled:opacity-60"
                          >
                            {previewJob.has_applied ? "Applied ✓" : "Apply Now"}
                          </button>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-hf-surfaceAlt/60 border border-hf-border flex flex-wrap items-center justify-between gap-3 text-xs">
                        <span>
                          Salary:{" "}
                          <strong className="text-hf-text">
                            {formatSalary(previewJob.salary_min, previewJob.salary_max)}
                          </strong>
                        </span>
                        <span>
                          Experience:{" "}
                          <strong className="text-hf-text">{previewJob.experience_level}</strong>
                        </span>
                        <Link
                          to={`/jobs/${previewJob.id}`}
                          className="text-hf-accent font-bold inline-flex items-center gap-1 hover:underline"
                        >
                          Full Page <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      <div>
                        <h3 className="font-display text-sm font-bold text-hf-text mb-1.5">
                          Role Overview
                        </h3>
                        <p className="text-xs text-hf-muted leading-relaxed">
                          {previewJob.description}
                        </p>
                      </div>

                      {previewJob.responsibilities?.length > 0 && (
                        <div>
                          <h3 className="font-display text-sm font-bold text-hf-text mb-2">
                            Key Responsibilities
                          </h3>
                          <ul className="space-y-1.5">
                            {previewJob.responsibilities.slice(0, 4).map((r, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-hf-muted">
                                <CheckCircle2 className="w-3.5 h-3.5 text-hf-accent mt-0.5 shrink-0" />
                                <span>{r}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {(previewJob.skills || []).map((sk) => (
                          <span
                            key={sk}
                            className="px-2.5 py-1 rounded-lg bg-hf-accentSoft text-hf-accent text-[11px] font-semibold"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {(hasNext || hasPrev) && (
                <div className="flex items-center justify-center gap-3 pt-4">
                  <button
                    disabled={!hasPrev}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-4 py-2 rounded-xl border border-hf-border text-xs font-semibold text-hf-text disabled:opacity-40 flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>
                  <span className="text-xs font-semibold text-hf-muted">Page {page}</span>
                  <button
                    disabled={!hasNext}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-4 py-2 rounded-xl border border-hf-border text-xs font-semibold text-hf-text disabled:opacity-40 flex items-center gap-1"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Floating Compare Bar */}
      <AnimatePresence>
        {compareList.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 hf-card rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-4 border border-hf-accent/40"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-hf-text">
              <GitCompare className="w-4 h-4 text-hf-accent" />
              <span>{compareList.length}/3 Jobs Selected</span>
            </div>
            <button
              onClick={() => setShowCompareModal(true)}
              disabled={compareList.length < 2}
              className="px-4 py-1.5 rounded-xl hf-gradient-bg text-white text-xs font-bold disabled:opacity-40"
            >
              Compare Side-by-Side
            </button>
            <button
              onClick={() => setCompareList([])}
              className="text-xs text-hf-muted hover:text-hf-text font-semibold"
            >
              Clear
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Compare Modal */}
      <AnimatePresence>
        {showCompareModal && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCompareModal(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="hf-card relative z-10 w-full max-w-4xl rounded-3xl p-6 max-h-[85vh] overflow-y-auto space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-extrabold text-hf-text flex items-center gap-2">
                  <GitCompare className="w-5 h-5 text-hf-accent" /> Side-by-Side Role Comparison
                </h2>
                <button
                  onClick={() => setShowCompareModal(false)}
                  className="p-2 rounded-xl text-hf-muted hover:text-hf-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {compareList.map((cj) => (
                  <div
                    key={cj.id}
                    className="p-4 rounded-2xl border border-hf-border bg-hf-surfaceAlt/50 space-y-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-hf-accent">{cj.company_name}</p>
                      <h3 className="font-display text-base font-bold text-hf-text mt-0.5">
                        {cj.title}
                      </h3>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <p className="flex justify-between">
                        <span className="text-hf-muted">Salary:</span>
                        <strong className="text-hf-text">
                          {formatSalary(cj.salary_min, cj.salary_max)}
                        </strong>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-hf-muted">Work Mode:</span>
                        <strong className="text-hf-text">{cj.work_mode}</strong>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-hf-muted">Level:</span>
                        <strong className="text-hf-text">{cj.experience_level}</strong>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-hf-muted">Location:</span>
                        <strong className="text-hf-text truncate max-w-[140px]">
                          {cj.location}
                        </strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-2 border-t border-hf-border">
                      {(cj.skills || []).map((sk) => (
                        <span
                          key={sk}
                          className="px-2 py-0.5 rounded-md bg-hf-accentSoft text-hf-accent text-[10px] font-semibold"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        setShowCompareModal(false);
                        setApplyTarget(cj);
                      }}
                      className="w-full py-2 rounded-xl hf-gradient-bg text-white text-xs font-bold"
                    >
                      {cj.has_applied ? "Applied ✓" : "Apply Now"}
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ApplyModal
        job={applyTarget}
        onClose={() => setApplyTarget(null)}
        onSuccess={(jobId) => {
          setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, has_applied: true } : j)));
          if (previewJob?.id === jobId) setPreviewJob({ ...previewJob, has_applied: true });
        }}
      />
    </div>
  );
}
