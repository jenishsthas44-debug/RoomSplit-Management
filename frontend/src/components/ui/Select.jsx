export default function Select({
  label,
  id,
  error,
  children,
  className = "",
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-stone-700">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? "true" : "false"}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 text-sm text-stone-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 ${
          error ? "border-red-500" : "border-stone-300"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
