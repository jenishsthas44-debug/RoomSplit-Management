const badgeVariants = {
  brand: "bg-brand-50 text-brand-700 ring-1 ring-brand-200",
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  warning: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  danger: "bg-red-50 text-red-700 ring-1 ring-red-200",
  neutral: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
};

export default function Badge({
  variant = "neutral",
  className = "",
  children,
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeVariants[variant] || badgeVariants.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
