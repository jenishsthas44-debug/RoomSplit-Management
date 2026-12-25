export default function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-xl border border-stone-200/90 bg-white p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}
