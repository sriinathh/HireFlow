interface Props {
  initials: string;
  color: string;
  size?: "sm" | "md" | "lg";
}

export function CompanyLogo({ initials, color, size = "md" }: Props) {
  const sizes = {
    sm: "w-9 h-9 text-xs rounded-xl",
    md: "w-12 h-12 text-sm rounded-2xl",
    lg: "w-16 h-16 text-lg rounded-2xl",
  };
  return (
    <div
      className={`${sizes[size]} flex items-center justify-center font-display font-bold text-white shrink-0 shadow-sm relative overflow-hidden`}
      style={{
        background: `linear-gradient(135deg, ${color}, ${color}cc)`,
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-white/25" />
      <span className="relative z-10 tracking-tight">{initials}</span>
    </div>
  );
}
