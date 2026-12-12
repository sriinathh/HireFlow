import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ThemeMode } from "../types";

export interface AccentPreset {
  id: string;
  label: string;
  primary: string;
  secondary: string;
  soft: string;
  glow: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  {
    id: "indigo",
    label: "Indigo Violet",
    primary: "#4f46e5",
    secondary: "#7c3aed",
    soft: "rgba(79, 70, 229, 0.14)",
    glow: "rgba(99, 102, 241, 0.32)",
  },
  {
    id: "electric",
    label: "Electric Cyan",
    primary: "#2563eb",
    secondary: "#06b6d4",
    soft: "rgba(37, 99, 235, 0.14)",
    glow: "rgba(6, 182, 212, 0.35)",
  },
  {
    id: "aurora",
    label: "Aurora Orchid",
    primary: "#a855f7",
    secondary: "#ec4899",
    soft: "rgba(168, 85, 247, 0.18)",
    glow: "rgba(236, 72, 153, 0.36)",
  },
  {
    id: "emerald",
    label: "Emerald Mint",
    primary: "#059669",
    secondary: "#14b8a6",
    soft: "rgba(5, 150, 105, 0.14)",
    glow: "rgba(20, 184, 166, 0.32)",
  },
];

interface ThemeState {
  theme: ThemeMode;
  accentId: string;
  compactDensity: boolean;
  studioOpen: boolean;
  setTheme: (theme: ThemeMode) => void;
  setAccentId: (id: string) => void;
  setCompactDensity: (compact: boolean) => void;
  setStudioOpen: (open: boolean) => void;
  applyToDocument: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "light",
      accentId: "indigo",
      compactDensity: false,
      studioOpen: false,
      setTheme: (theme) => {
        const nextAccent =
          theme === "aurora" ? "aurora" : theme === "dark" ? "electric" : "indigo";
        set({ theme, accentId: nextAccent });
        setTimeout(() => get().applyToDocument(), 0);
      },
      setAccentId: (accentId) => {
        set({ accentId });
        setTimeout(() => get().applyToDocument(), 0);
      },
      setCompactDensity: (compactDensity) => set({ compactDensity }),
      setStudioOpen: (studioOpen) => set({ studioOpen }),
      applyToDocument: () => {
        const { theme, accentId } = get();
        const root = document.documentElement;
        root.setAttribute("data-theme", theme);
        const preset = ACCENT_PRESETS.find((p) => p.id === accentId);
        if (preset) {
          root.style.setProperty("--hf-accent", preset.primary);
          root.style.setProperty("--hf-accent-two", preset.secondary);
          root.style.setProperty("--hf-accent-soft", preset.soft);
          root.style.setProperty("--hf-accent-glow", preset.glow);
        }
      },
    }),
    { name: "hireflow-theme-v1" }
  )
);
