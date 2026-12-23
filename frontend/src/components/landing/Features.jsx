import Container from "../layout/Container";

const capabilities = [
  {
    code: "01 / AUTH & ROLES",
    title: "Role-aware registration with photo verification",
    description:
      "Roommates upload a mandatory profile picture at sign-up so every member in a flat is recognizable. Room Admins can set up accounts optionally.",
  },
  {
    code: "02 / HOUSEHOLDS",
    title: "6-character room codes & member management",
    description:
      "Create a household like Flat 4B - Baneshwor, invite flatmates by code, promote co-admins, or update room settings.",
  },
  {
    code: "03 / EXPENSES & RECEIPTS",
    title: "Automatic splits with bill receipt uploads",
    description:
      "Log rent, electricity, water, or groceries in NPR, attach receipt images or PDFs, and calculate equal or custom shares accurately.",
  },
  {
    code: "04 / BALANCES & SETTLEMENTS",
    title: "Live net balances & payment proof tracking",
    description:
      "See exactly who owes whom after netting expenses against paid eSewa, Khalti, Cash, or bank settlements.",
  },
  {
    code: "05 / REMINDERS",
    title: "Recurring household due-date schedule",
    description:
      "Room Admins manage monthly rent, internet, and utility reminders so bills are never paid late.",
  },
  {
    code: "06 / REPORTS",
    title: "Monthly totals & category breakdowns",
    description:
      "Review real spending trends across categories and months directly from your recorded household ledger.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 border-b border-stone-200 bg-white py-14 sm:py-20">
      <Container>
        <div className="flex flex-col gap-4 border-b border-stone-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
              Built For Shared Living
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Practical tools for every flatmate and Room Admin
            </h2>
          </div>
          <p className="max-w-md text-sm text-stone-600">
            Every page connects directly to the PostgreSQL ledger with role-based
            permissions for members and Room Admins.
          </p>
        </div>

        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-stone-200 bg-stone-200 md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((item) => (
            <div key={item.code} className="bg-white p-6 sm:p-8">
              <p className="font-mono text-xs font-semibold text-brand-700">
                {item.code}
              </p>
              <h3 className="mt-3 text-lg font-semibold text-stone-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
