import { resolveAssetUrl } from "../../services/api";

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl",
};

function getInitials(name) {
  if (!name || typeof name !== "string") return "RS";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "RS";
}

export default function Avatar({
  src,
  name,
  size = "md",
  className = "",
}) {
  const resolved = resolveAssetUrl(src);
  const sizeClass = sizes[size] || sizes.md;

  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name || "User profile"}
        className={`${sizeClass} shrink-0 rounded-full border border-stone-200 object-cover bg-stone-100 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name || "User avatar"}
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-100 font-semibold text-brand-700 ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
