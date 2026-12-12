import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="hf-card rounded-3xl p-10 text-center flex flex-col items-center justify-center"
    >
      <div className="w-14 h-14 rounded-2xl bg-hf-accentSoft flex items-center justify-center text-hf-accent mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="font-display text-lg font-bold text-hf-text">{title}</h3>
      <p className="text-sm text-hf-muted max-w-md mt-1.5 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-5 px-5 py-2.5 rounded-xl hf-gradient-bg text-white text-sm font-semibold shadow-glow hover:opacity-95 transition-opacity"
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}
