import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

const messyItems = [
  '"Who paid the electricity bill?"',
  '"You still owe me for groceries!"',
  '"I lost the Wi-Fi receipt..."',
  "Total? Nobody is sure.",
];

const clearItems = [
  { label: "Rent", amount: "NPR 24,000" },
  { label: "Groceries", amount: "NPR 2,350" },
  { label: "Wi-Fi", amount: "NPR 1,500" },
];

export default function Hero() {
  return (
    <section
      id="top"
      className="border-b border-slate-200 bg-gradient-to-b from-brand-50 to-slate-50"
    >
      <Container className="py-14 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-block rounded-full bg-brand-100 px-3.5 py-1 text-xs font-semibold text-brand-700">
            Roommate Expense Management Website
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Stop arguing over who paid what.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            RoomSplit gives housemates one shared ledger to log rent, groceries,
            and utility bills, split costs automatically, and keep balances clear.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button as={Link} to="/register" className="sm:min-w-44">
              Create an account
            </Button>
            <Button as="a" href="#features" variant="outline">
              See features
            </Button>
          </div>
        </div>

        {/* Comparison card matching Figure 1 from the RoomSplit proposal */}
        <div className="mx-auto mt-12 max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
              <div className="rounded-lg bg-rose-500 px-4 py-3 text-center text-white">
                <p className="text-sm font-bold">Messy &amp; Awkward</p>
                <p className="text-xs text-rose-100">
                  Forgotten bills, notebook sums, endless chats
                </p>
              </div>
              <ul className="mt-4 space-y-2.5">
                {messyItems.map((line) => (
                  <li
                    key={line}
                    className="rounded-lg border border-rose-200 bg-white px-3.5 py-2.5 text-xs text-slate-600"
                  >
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4">
              <div className="rounded-lg bg-brand-600 px-4 py-3 text-center text-white">
                <p className="text-sm font-bold">Clear, Fair &amp; Automatic</p>
                <p className="text-xs text-brand-100">
                  Shared ledger, auto split, clear settle up
                </p>
              </div>
              <ul className="mt-4 space-y-2.5">
                {clearItems.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-medium text-slate-700">
                      {item.label}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {item.amount}
                    </span>
                    <span className="font-semibold text-brand-700">
                      Split &#10003;
                    </span>
                  </li>
                ))}
                <li className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-center text-xs font-semibold text-emerald-800">
                  Bikash owes Unish NPR 1,450
                </li>
              </ul>
            </div>
          </div>
          <p className="mt-5 text-center text-sm font-bold italic text-slate-800">
            Simple. Fair. Transparent.
          </p>
        </div>
      </Container>
    </section>
  );
}
