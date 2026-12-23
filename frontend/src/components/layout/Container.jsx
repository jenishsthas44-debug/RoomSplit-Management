export default function Container({
  children,
  fluid = false,
  className = "",
}) {
  return (
    <div
      className={`mx-auto w-full ${
        fluid ? "max-w-none" : "max-w-[1600px]"
      } px-4 sm:px-6 lg:px-10 xl:px-14 ${className}`}
    >
      {children}
    </div>
  );
}
