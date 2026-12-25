import authFlatImg from "../../assets/images/auth-flat.jpg";

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-8rem)] w-full bg-canvas px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-2xl border border-stone-200 bg-white lg:grid-cols-12">
        <div className="hidden flex-col justify-between border-r border-stone-200 bg-sand/40 p-8 lg:col-span-5 lg:flex">
          <div>
            <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
              RoomSplit Household Portal
            </p>
            <h2 className="mt-2 text-2xl font-bold text-stone-900">
              Clear expenses. Zero awkward reminders.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Keep rent, electricity, groceries, and Wi-Fi organized in one
              shared ledger with verified roommates.
            </p>
          </div>

          <div className="my-6 overflow-hidden rounded-xl border border-stone-200 bg-white">
            <img
              src={authFlatImg}
              alt="Cozy shared apartment living corner illustration"
              className="h-72 w-full object-cover"
            />
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-4 text-xs text-stone-600">
            <p className="font-semibold text-stone-900">
              Account Photo Policy
            </p>
            <p className="mt-1">
              Regular roommates must upload a profile picture when registering.
              Room Admins may upload one optionally.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mx-auto max-w-lg">
            <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">{subtitle}</p>
            <div className="mt-6">{children}</div>
            {footer && (
              <p className="mt-6 text-center text-sm text-stone-600">{footer}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
