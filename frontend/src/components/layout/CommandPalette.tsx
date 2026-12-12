import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  ClipboardList,
  Compass,
  LayoutDashboard,
  Palette,
  Search,
  Shield,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import api from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import { useThemeStore } from "../../store/themeStore";
import type { Job } from "../../types";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: Props) {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { setTheme, setStudioOpen } = useThemeStore();
  const [query, setQuery] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
        else window.dispatchEvent(new CustomEvent("hireflow:open-command"));
      } else if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/jobs/", {
          params: query ? { search: query } : { trending: "true" },
        });
        setJobs((data.results || data).slice(0, 5));
      } catch {
        setJobs([]);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [open, query]);

  const commands = [
    { label: "Explore Job Discovery", icon: Compass, to: "/jobs", group: "Navigation" },
    { label: "Browse Companies", icon: Building2, to: "/companies", group: "Navigation" },
    ...(user?.role === "candidate"
      ? [
          { label: "Candidate Dashboard", icon: LayoutDashboard, to: "/dashboard", group: "Workspace" },
          { label: "Application Tracker", icon: ClipboardList, to: "/applications", group: "Workspace" },
          { label: "Profile & Resume Studio", icon: UserCheck, to: "/profile", group: "Workspace" },
        ]
      : []),
    ...(user?.role === "recruiter" || user?.role === "admin"
      ? [{ label: "Recruiter ATS Workspace", icon: Users, to: "/recruiter", group: "Workspace" }]
      : []),
    ...(user?.role === "admin"
      ? [{ label: "Admin Control Center", icon: Shield, to: "/admin", group: "Workspace" }]
      : []),
  ].filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  const go = (to: string) => {
    navigate(to);
    onClose();
    setQuery("");
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="hf-card relative z-10 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-hf-border">
              <Search className="w-4 h-4 text-hf-muted shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search jobs, navigate pages, or switch themes..."
                className="w-full bg-transparent text-sm text-hf-text placeholder:text-hf-muted focus:outline-none"
              />
              <kbd className="text-[11px] px-2 py-0.5 rounded-md border border-hf-border text-hf-muted">
                ESC
              </kbd>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
              {commands.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-hf-muted">
                    Quick Navigation
                  </p>
                  <div className="space-y-0.5">
                    {commands.map((cmd) => {
                      const Icon = cmd.icon;
                      return (
                        <button
                          key={cmd.to}
                          onClick={() => go(cmd.to)}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-hf-text hover:bg-hf-accentSoft transition-colors text-left"
                        >
                          <Icon className="w-4 h-4 text-hf-accent" />
                          <span className="flex-1 font-medium">{cmd.label}</span>
                          <span className="text-[11px] text-hf-muted">{cmd.group}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {jobs.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-hf-muted">
                    {query ? "Matching Opportunities" : "Trending Opportunities"}
                  </p>
                  <div className="space-y-0.5">
                    {jobs.map((job) => (
                      <button
                        key={job.id}
                        onClick={() => go(`/jobs/${job.id}`)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-hf-text hover:bg-hf-accentSoft transition-colors text-left"
                      >
                        <Briefcase className="w-4 h-4 text-hf-accentTwo shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{job.title}</p>
                          <p className="text-xs text-hf-muted truncate">
                            {job.company_name} · {job.work_mode} · {job.location}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-hf-muted">
                  Theme Studio
                </p>
                <div className="grid grid-cols-2 gap-1.5 px-1">
                  <button
                    onClick={() => {
                      setTheme("light");
                      onClose();
                    }}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-hf-text hover:bg-hf-accentSoft"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    Professional Light
                  </button>
                  <button
                    onClick={() => {
                      setTheme("dark");
                      onClose();
                    }}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-hf-text hover:bg-hf-accentSoft"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                    Midnight Dark
                  </button>
                  <button
                    onClick={() => {
                      setTheme("aurora");
                      onClose();
                    }}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-hf-text hover:bg-hf-accentSoft"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    Aurora Gradient
                  </button>
                  <button
                    onClick={() => {
                      onClose();
                      setStudioOpen(true);
                    }}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-hf-text hover:bg-hf-accentSoft"
                  >
                    <Palette className="w-3.5 h-3.5 text-hf-accent" />
                    Open Theme Studio
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
