import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  ClipboardList,
  Command,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Palette,
  Shield,
  Sparkles,
  Sun,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import api from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import { useThemeStore } from "../../store/themeStore";
import { NotificationCenter } from "./NotificationCenter";

interface Props {
  onOpenCommand: () => void;
}

export function Navbar({ onOpenCommand }: Props) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, setTheme, setStudioOpen } = useThemeStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    api
      .get("/health/")
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));
  }, []);

  const cycleTheme = () => {
    const order = ["light", "dark", "aurora"] as const;
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  };

  const navLinks = [
    { label: "Jobs", to: "/jobs", icon: Compass },
    { label: "Companies", to: "/companies", icon: Building2 },
    ...(user?.role === "candidate"
      ? [
          { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
          { label: "Tracker", to: "/applications", icon: ClipboardList },
          { label: "Profile", to: "/profile", icon: UserCheck },
        ]
      : []),
    ...(user?.role === "recruiter"
      ? [{ label: "Recruiter ATS", to: "/recruiter", icon: Users }]
      : []),
    ...(user?.role === "admin"
      ? [
          { label: "Recruiter ATS", to: "/recruiter", icon: Users },
          { label: "Admin", to: "/admin", icon: Shield },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl border-b border-hf-border bg-hf-bg/75">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl hf-gradient-bg flex items-center justify-center text-white shadow-glow group-hover:scale-105 transition-transform">
              <Briefcase className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="font-display font-extrabold text-lg tracking-tight text-hf-text">
                Hire<span className="hf-gradient-text">Flow</span>
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      isActive
                        ? "bg-hf-accentSoft text-hf-accent"
                        : "text-hf-muted hover:text-hf-text hover:bg-hf-surfaceAlt/60"
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {apiOnline !== null && (
            <span
              title={
                apiOnline
                  ? "Connected to Django REST API"
                  : "Django API offline — start backend on port 8000"
              }
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                apiOnline
                  ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-500"
                  : "border-amber-500/25 bg-amber-500/10 text-amber-500"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiOnline ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                }`}
              />
              {apiOnline ? "API Live" : "API Offline"}
            </span>
          )}

          <button
            onClick={onOpenCommand}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-hf-border bg-hf-surface text-xs text-hf-muted hover:text-hf-text hover:border-hf-accent/40 transition-all"
          >
            <Command className="w-3.5 h-3.5 text-hf-accent" />
            <span>Quick Search</span>
            <kbd className="px-1.5 py-0.5 text-[10px] rounded border border-hf-border">Ctrl K</kbd>
          </button>

          <button
            onClick={cycleTheme}
            title={`Theme: ${theme}`}
            className="p-2 rounded-xl border border-hf-border bg-hf-surface hover:bg-hf-surfaceAlt text-hf-text transition-colors"
            aria-label="Cycle theme"
          >
            {theme === "light" ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : theme === "dark" ? (
              <Moon className="w-4 h-4 text-sky-400" />
            ) : (
              <Sparkles className="w-4 h-4 text-purple-400" />
            )}
          </button>

          <button
            onClick={() => setStudioOpen(true)}
            title="Open Theme Studio"
            className="p-2 rounded-xl border border-hf-border bg-hf-surface hover:bg-hf-surfaceAlt text-hf-text transition-colors"
            aria-label="Theme Studio"
          >
            <Palette className="w-4 h-4 text-hf-accent" />
          </button>

          <NotificationCenter />

          {user ? (
            <div className="hidden sm:flex items-center gap-2 pl-1">
              <button
                onClick={() =>
                  navigate(
                    user.role === "recruiter"
                      ? "/recruiter"
                      : user.role === "admin"
                        ? "/admin"
                        : "/dashboard"
                  )
                }
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl border border-hf-border bg-hf-surface hover:border-hf-accent/40 transition-colors"
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: user.avatar_color || "#6366f1" }}
                >
                  {(user.first_name?.[0] || user.email[0]).toUpperCase()}
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-bold text-hf-text max-w-[110px] truncate">
                    {user.full_name}
                  </p>
                  <p className="text-[10px] text-hf-muted capitalize">{user.role}</p>
                </div>
              </button>
              <button
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="p-2 rounded-xl border border-hf-border bg-hf-surface text-hf-muted hover:text-rose-500 transition-colors"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-hf-text hover:bg-hf-surfaceAlt transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl hf-gradient-bg text-white text-xs font-semibold shadow-glow hover:opacity-95 transition-opacity"
              >
                Get Started
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl border border-hf-border bg-hf-surface text-hf-text"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-hf-border bg-hf-surface/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="p-4 space-y-2">
              {navLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                        isActive ? "bg-hf-accentSoft text-hf-accent" : "text-hf-text"
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </NavLink>
                );
              })}

              <div className="pt-2 border-t border-hf-border flex items-center gap-2">
                {user ? (
                  <button
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                      navigate("/");
                    }}
                    className="w-full py-2.5 rounded-xl border border-rose-500/30 text-rose-500 text-xs font-semibold"
                  >
                    Sign Out ({user.full_name})
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 text-center py-2.5 rounded-xl border border-hf-border text-xs font-semibold text-hf-text"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 text-center py-2.5 rounded-xl hf-gradient-bg text-white text-xs font-semibold"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
