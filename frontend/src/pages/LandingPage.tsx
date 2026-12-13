import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Code2,
  Cpu,
  Globe,
  Layers,
  LineChart,
  MapPin,
  Megaphone,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import api from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { useToastStore } from "../store/toastStore";
import type { Company, Job } from "../types";
import { ApplyModal } from "../components/jobs/ApplyModal";
import { JobCard } from "../components/jobs/JobCard";
import { AnimatedCounter } from "../components/ui/AnimatedCounter";
import { CompanyLogo } from "../components/ui/CompanyLogo";
import { JobCardSkeleton } from "../components/ui/Skeletons";

const CATEGORIES = [
  { name: "Engineering", icon: Code2, count: "1,420+ roles", color: "from-indigo-500 to-violet-500" },
  { name: "Design", icon: Palette, count: "480+ roles", color: "from-rose-500 to-pink-500" },
  { name: "AI & Data", icon: Cpu, count: "630+ roles", color: "from-sky-500 to-cyan-500" },
  { name: "Product", icon: Layers, count: "390+ roles", color: "from-emerald-500 to-teal-500" },
  { name: "Marketing", icon: Megaphone, count: "270+ roles", color: "from-amber-500 to-orange-500" },
  { name: "Operations", icon: LineChart, count: "310+ roles", color: "from-purple-500 to-indigo-500" },
];

const TESTIMONIALS = [
  {
    name: "Marcus Chen",
    role: "Staff Frontend Engineer at Linearity Labs",
    quote:
      "HireFlow's transparent compensation ranges and live application timeline replaced weeks of guessing with two focused interviews and an offer.",
    avatar: "MC",
    color: "#6366f1",
  },
  {
    name: "Elena Vance",
    role: "Head of Technical Recruiting",
    quote:
      "Reviewing portfolios, previewing resumes, and scheduling panel interviews inside one cohesive workspace cut our time-to-hire by 42%.",
    avatar: "EV",
    color: "#0ea5e9",
  },
  {
    name: "Priya Nair",
    role: "Principal Product Designer at Atelier",
    quote:
      "The Aurora theme and command-palette job discovery feel like Linear meets Wellfound. Best career platform I have ever used.",
    avatar: "PN",
    color: "#a855f7",
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All");
  const [category, setCategory] = useState("All");
  const [trendingJobs, setTrendingJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [publicStats, setPublicStats] = useState<{
    active_jobs: number;
    companies: number;
    candidates: number;
    applications: number;
    category_counts?: Record<string, number>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyTarget, setApplyTarget] = useState<Job | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get("/jobs/", { params: { trending: "true" } }),
      api.get("/companies/", { params: { featured: "true" } }),
      api.get("/dashboard/public-stats/"),
    ])
      .then(([jobsRes, compRes, statsRes]) => {
        setTrendingJobs((jobsRes.data.results || jobsRes.data).slice(0, 6));
        setCompanies(compRes.data.slice(0, 6));
        setPublicStats(statsRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (location !== "All") params.set("location", location);
    if (category !== "All") params.set("category", category);
    navigate(`/jobs?${params.toString()}`);
  };

  const handleToggleSave = async (jobId: number) => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const { data } = await api.post(`/jobs/${jobId}/save/`);
      setTrendingJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, is_saved: data.saved } : j))
      );
      pushToast({
        type: "info",
        title: data.saved ? "Saved to your shortlist" : "Removed from saved jobs",
      });
    } catch {
      pushToast({ type: "error", title: "Could not update saved job" });
    }
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await api.post("/notifications/newsletter/", { email: newsletterEmail.trim() });
      pushToast({
        type: "success",
        title: "Subscribed to HireFlow Weekly",
        description: `Curated high-signal roles will arrive at ${newsletterEmail}.`,
      });
      setNewsletterEmail("");
    } catch {
      pushToast({
        type: "error",
        title: "Could not subscribe",
        description: "Please enter a valid email and ensure backend is running.",
      });
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="pb-12">
      {/* Hero Section */}
      <section className="relative pt-14 pb-20 sm:pt-20 sm:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-hf-border bg-hf-surface/90 text-xs font-semibold text-hf-accent mb-6 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen Talent & Recruitment Intelligence</span>
              <span className="px-2 py-0.5 rounded-full bg-hf-accentSoft text-[10px]">2026</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-hf-text leading-[1.08]"
            >
              Discover Opportunities.{" "}
              <span className="hf-gradient-text">Build Your Future.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="mt-5 text-base sm:text-lg text-hf-muted max-w-2xl mx-auto leading-relaxed"
            >
              Connect with verified engineering, product, and AI teams. Track every application stage in real time and manage interviews in one precision workspace.
            </motion.p>

            {/* Hero Job Search Panel */}
            <motion.form
              onSubmit={handleSearchSubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-9 hf-card rounded-2xl sm:rounded-3xl p-2.5 sm:p-3 shadow-2xl"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                <div className="md:col-span-5 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-hf-surfaceAlt/60 border border-hf-border">
                  <Search className="w-4 h-4 text-hf-accent shrink-0" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Role, skill, or company (e.g. React, AI)..."
                    className="w-full bg-transparent text-sm text-hf-text placeholder:text-hf-muted focus:outline-none"
                  />
                </div>

                <div className="md:col-span-3 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-hf-surfaceAlt/60 border border-hf-border">
                  <MapPin className="w-4 h-4 text-hf-accentTwo shrink-0" />
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    aria-label="Location filter"
                    className="w-full bg-transparent text-sm text-hf-text focus:outline-none"
                  >
                    <option value="All">All Locations</option>
                    <option value="Remote">Remote</option>
                    <option value="San Francisco">San Francisco, CA</option>
                    <option value="New York">New York, NY</option>
                    <option value="London">London, UK</option>
                    <option value="Seattle">Seattle, WA</option>
                    <option value="Austin">Austin, TX</option>
                  </select>
                </div>

                <div className="md:col-span-2 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-hf-surfaceAlt/60 border border-hf-border">
                  <Briefcase className="w-4 h-4 text-hf-muted shrink-0" />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    aria-label="Job category filter"
                    className="w-full bg-transparent text-sm text-hf-text focus:outline-none"
                  >
                    <option value="All">All Roles</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="md:col-span-2 w-full py-3 px-4 rounded-xl hf-gradient-bg text-white text-sm font-bold shadow-glow hover:opacity-95 transition-opacity flex items-center justify-center gap-1.5"
                >
                  <span>Find Jobs</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.form>

            {/* Quick action pills */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-hf-muted"
            >
              <span>Popular searches:</span>
              {["React", "Python", "Design Systems", "Remote", "AI"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => navigate(`/jobs?search=${encodeURIComponent(tag)}`)}
                  className="px-3 py-1 rounded-full border border-hf-border bg-hf-surface hover:border-hf-accent/50 hover:text-hf-accent transition-colors font-medium"
                >
                  {tag}
                </button>
              ))}
              <Link
                to="/dashboard"
                className="px-3.5 py-1 rounded-full bg-hf-accentSoft text-hf-accent font-bold hover:opacity-90 transition-opacity inline-flex items-center gap-1"
              >
                Open Live Dashboard <ArrowRight className="w-3 h-3" />
              </Link>
            </motion.div>
          </div>

          {/* Floating SaaS KPI Strip */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28 }}
            className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {[
              {
                label: "Live Open Roles",
                value: publicStats?.active_jobs ?? 9,
                suffix: "",
                icon: Briefcase,
              },
              {
                label: "Verified Companies",
                value: publicStats?.companies ?? 6,
                suffix: "",
                icon: Building2,
              },
              {
                label: "Active Candidates",
                value: publicStats?.candidates ?? 2,
                suffix: "",
                icon: Users,
              },
              {
                label: "Applications Tracked",
                value: publicStats?.applications ?? 4,
                suffix: "",
                icon: TrendingUp,
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="hf-card rounded-2xl p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-hf-accentSoft text-hf-accent flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-display text-2xl font-extrabold text-hf-text">
                      <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    </p>
                    <p className="text-xs text-hf-muted font-medium">{stat.label}</p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Featured Companies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-hf-accent">
              Hiring Partners
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-hf-text mt-1">
              Featured Verified Companies
            </h2>
          </div>
          <Link
            to="/companies"
            className="text-xs font-bold text-hf-accent hover:underline inline-flex items-center gap-1"
          >
            View all companies <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((company, idx) => (
            <motion.div
              key={company.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => navigate(`/jobs?company=${company.id}`)}
              className="hf-card rounded-2xl p-5 cursor-pointer hover:border-hf-accent/40 transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <CompanyLogo initials={company.logo_initials} color={company.logo_color} />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display font-bold text-base text-hf-text group-hover:text-hf-accent transition-colors">
                        {company.name}
                      </h3>
                      {company.is_verified && (
                        <BadgeCheck className="w-4 h-4 text-hf-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-hf-muted">
                      {company.industry} · {company.location}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-hf-accentSoft text-hf-accent">
                  {company.open_jobs_count} open
                </span>
              </div>
              <p className="text-xs text-hf-muted mt-3 line-clamp-2 leading-relaxed">
                {company.tagline}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Popular Job Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-hf-accent">
              Browse By Craft
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-hf-text mt-1">
              Popular Career Categories
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            const liveCount = publicStats?.category_counts?.[cat.name];
            return (
              <motion.button
                key={cat.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ y: -4 }}
                onClick={() => navigate(`/jobs?category=${encodeURIComponent(cat.name)}`)}
                className="hf-card rounded-2xl p-4 text-left hover:border-hf-accent/50 transition-all group"
              >
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <p className="font-display font-bold text-sm text-hf-text">{cat.name}</p>
                <p className="text-[11px] text-hf-muted mt-0.5">
                  {liveCount !== undefined ? `${liveCount} live roles` : cat.count}
                </p>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Trending Opportunities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-hf-accent">
              Curated This Week
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-hf-text mt-1">
              Trending Opportunities
            </h2>
          </div>
          <Link
            to="/jobs"
            className="text-xs font-bold text-hf-accent hover:underline inline-flex items-center gap-1"
          >
            Explore all roles <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <JobCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {trendingJobs.map((job, idx) => (
              <JobCard
                key={job.id}
                job={job}
                index={idx}
                onToggleSave={handleToggleSave}
                onQuickApply={(selected) => setApplyTarget(selected)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Dual Role Showcase + Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-14">
          <div className="hf-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-hf-accentSoft text-hf-accent text-xs font-bold">
                <Globe className="w-3.5 h-3.5" /> For Job Seekers
              </span>
              <h3 className="font-display text-2xl font-extrabold text-hf-text mt-4">
                Your entire job search, tracked like a modern product pipeline.
              </h3>
              <p className="text-sm text-hf-muted mt-2 leading-relaxed">
                Upload resumes with drag-and-drop, get real-time status timelines from Applied to Offer, and manage upcoming interviews seamlessly.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl hf-gradient-bg text-white text-xs font-bold shadow-glow"
              >
                Create Candidate Profile
              </Link>
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-xl border border-hf-border text-xs font-bold text-hf-text hover:bg-hf-surfaceAlt"
              >
                Try 1-Click Demo
              </Link>
            </div>
          </div>

          <div className="hf-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" /> For Recruiters & Teams
              </span>
              <h3 className="font-display text-2xl font-extrabold text-hf-text mt-4">
                Publish roles, shortlist top matches, and schedule interviews fast.
              </h3>
              <p className="text-sm text-hf-muted mt-2 leading-relaxed">
                Inspect candidate profiles and resume summaries side by side, move applicants across stages, and track hiring funnel velocity with live Recharts analytics.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/recruiter"
                className="px-5 py-2.5 rounded-xl bg-hf-text text-hf-bg text-xs font-bold hover:opacity-90 transition-opacity"
              >
                Open Recruiter ATS
              </Link>
              <Link
                to="/companies"
                className="px-5 py-2.5 rounded-xl border border-hf-border text-xs font-bold text-hf-text hover:bg-hf-surfaceAlt"
              >
                Verified Companies
              </Link>
            </div>
          </div>
        </div>

        {/* Testimonials */}
        <div className="text-center mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-hf-text">
            Loved by Engineers, Designers & Hiring Teams
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="hf-card rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-amber-400 mb-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-hf-text leading-relaxed">“{t.quote}”</p>
              </div>
              <div className="flex items-center gap-3 mt-5 pt-4 border-t border-hf-border">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: t.color }}
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="text-xs font-bold text-hf-text">{t.name}</p>
                  <p className="text-[11px] text-hf-muted">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-4">
        <div className="hf-card rounded-3xl p-8 sm:p-10 text-center relative overflow-hidden">
          <h3 className="font-display text-2xl font-extrabold text-hf-text">
            Get weekly high-signal roles tailored to your stack
          </h3>
          <p className="text-sm text-hf-muted mt-2 max-w-lg mx-auto">
            No spam. Only verified compensation-transparent roles from engineering-first companies.
          </p>
          <form
            onSubmit={handleNewsletter}
            className="mt-6 flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@domain.com"
              className="flex-1 rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-4 py-2.5 text-sm text-hf-text placeholder:text-hf-muted focus:outline-none focus:border-hf-accent"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-5 py-2.5 rounded-xl hf-gradient-bg text-white text-xs font-bold shadow-glow disabled:opacity-60"
            >
              {subscribing ? "Joining..." : "Subscribe"}
            </button>
          </form>
        </div>
      </section>

      <ApplyModal
        job={applyTarget}
        onClose={() => setApplyTarget(null)}
        onSuccess={(jobId) =>
          setTrendingJobs((prev) =>
            prev.map((j) => (j.id === jobId ? { ...j, has_applied: true } : j))
          )
        }
      />
    </div>
  );
}
