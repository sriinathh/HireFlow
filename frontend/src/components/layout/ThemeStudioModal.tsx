import { AnimatePresence, motion } from "framer-motion";
import { Check, Moon, Palette, Sparkles, Sun, X } from "lucide-react";
import { ACCENT_PRESETS, useThemeStore } from "../../store/themeStore";
import type { ThemeMode } from "../../types";

const THEMES: { id: ThemeMode; label: string; desc: string; icon: typeof Sun; preview: string }[] = [
  {
    id: "light",
    label: "Professional Light",
    desc: "Clean white, slate & indigo clarity",
    icon: Sun,
    preview: "linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)",
  },
  {
    id: "dark",
    label: "Midnight Dark",
    desc: "Deep navy, charcoal & electric blue",
    icon: Moon,
    preview: "linear-gradient(135deg, #070b14 0%, #1e293b 100%)",
  },
  {
    id: "aurora",
    label: "Aurora Gradient",
    desc: "Vibrant glass cards & radial glow",
    icon: Sparkles,
    preview: "linear-gradient(135deg, #1b1145 0%, #6d28d9 55%, #0891b2 100%)",
  },
];

export function ThemeStudioModal() {
  const {
    theme,
    accentId,
    compactDensity,
    studioOpen,
    setTheme,
    setAccentId,
    setCompactDensity,
    setStudioOpen,
  } = useThemeStore();

  return (
    <AnimatePresence>
      {studioOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setStudioOpen(false)}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="hf-card relative z-10 w-full max-w-lg rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl hf-gradient-bg flex items-center justify-center text-white">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-hf-text">Theme Studio</h2>
                  <p className="text-xs text-hf-muted">Customize HireFlow’s atmosphere & accents</p>
                </div>
              </div>
              <button
                onClick={() => setStudioOpen(false)}
                className="p-2 rounded-xl text-hf-muted hover:text-hf-text hover:bg-hf-surfaceAlt transition-colors"
                aria-label="Close Theme Studio"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-hf-muted mb-2.5">
                  Visual Style
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {THEMES.map((item) => {
                    const Icon = item.icon;
                    const active = theme === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setTheme(item.id)}
                        className={`text-left rounded-2xl p-3 border transition-all ${
                          active
                            ? "border-hf-accent ring-2 ring-hf-accent/30 bg-hf-accentSoft"
                            : "border-hf-border hover:border-hf-accent/40 bg-hf-surfaceAlt/50"
                        }`}
                      >
                        <div
                          className="h-12 w-full rounded-xl mb-2.5 border border-white/15 flex items-center justify-center"
                          style={{ background: item.preview }}
                        >
                          <Icon
                            className={`w-4 h-4 ${item.id === "light" ? "text-indigo-600" : "text-white"}`}
                          />
                        </div>
                        <p className="text-xs font-bold text-hf-text flex items-center justify-between">
                          {item.label}
                          {active && <Check className="w-3.5 h-3.5 text-hf-accent" />}
                        </p>
                        <p className="text-[11px] text-hf-muted mt-0.5 leading-snug">{item.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-hf-muted mb-2.5">
                  Accent Palette
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ACCENT_PRESETS.map((preset) => {
                    const active = accentId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => setAccentId(preset.id)}
                        className={`flex items-center gap-2 rounded-xl px-3 py-2 border text-xs font-semibold transition-all ${
                          active
                            ? "border-hf-accent bg-hf-accentSoft text-hf-text"
                            : "border-hf-border text-hf-muted hover:text-hf-text"
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${preset.primary}, ${preset.secondary})`,
                          }}
                        />
                        <span className="truncate">{preset.label.split(" ")[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-hf-border">
                <div>
                  <p className="text-sm font-semibold text-hf-text">Compact Card Density</p>
                  <p className="text-xs text-hf-muted">Tighter spacing for high-density workflows</p>
                </div>
                <button
                  onClick={() => setCompactDensity(!compactDensity)}
                  className={`w-12 h-6 rounded-full transition-colors p-0.5 ${
                    compactDensity ? "hf-gradient-bg" : "bg-slate-400/30"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      compactDensity ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
