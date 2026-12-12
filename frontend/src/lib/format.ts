import type { ApplicationStatus } from "../types";

export function formatSalary(min: number, max: number, currency = "USD"): string {
  const sym = currency === "EUR" ? "€" : currency === "GBP" ? "£" : "$";
  const fmt = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`);
  return `${sym}${fmt(min)} – ${sym}${fmt(max)}`;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const STATUS_COLORS: Record<
  ApplicationStatus,
  { bg: string; text: string; dot: string; border: string }
> = {
  Applied: {
    bg: "bg-slate-500/10",
    text: "text-slate-600 dark:text-slate-300",
    dot: "bg-slate-500",
    border: "border-slate-500/20",
  },
  "Under Review": {
    bg: "bg-sky-500/12",
    text: "text-sky-500",
    dot: "bg-sky-500",
    border: "border-sky-500/25",
  },
  Shortlisted: {
    bg: "bg-indigo-500/12",
    text: "text-indigo-500",
    dot: "bg-indigo-500",
    border: "border-indigo-500/25",
  },
  Interview: {
    bg: "bg-violet-500/14",
    text: "text-violet-500",
    dot: "bg-violet-500",
    border: "border-violet-500/30",
  },
  Selected: {
    bg: "bg-emerald-500/12",
    text: "text-emerald-500",
    dot: "bg-emerald-500",
    border: "border-emerald-500/25",
  },
  Rejected: {
    bg: "bg-rose-500/12",
    text: "text-rose-500",
    dot: "bg-rose-500",
    border: "border-rose-500/25",
  },
};

export function extractApiError(err: unknown, fallback = "Something went wrong."): string {
  if (typeof err === "object" && err !== null && "response" in err) {
    const resp = (err as { response?: { data?: Record<string, unknown> } }).response;
    const data = resp?.data;
    if (data) {
      if (typeof data.detail === "string") return data.detail;
      const firstKey = Object.keys(data)[0];
      if (firstKey) {
        const val = data[firstKey];
        if (Array.isArray(val) && typeof val[0] === "string") return val[0];
        if (typeof val === "string") return val;
      }
    }
  }
  return fallback;
}
