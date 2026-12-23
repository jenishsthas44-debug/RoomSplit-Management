import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import heroFlatImg from "../../assets/images/hero-flat.jpg";

const ledgerRows = [
  { item: "Monthly Rent (Flat 4B)", payer: "Unish", amount: "NPR 24,000", split: "Equal (4)" },
  { item: "NEA Electricity Bill", payer: "Bikash", amount: "NPR 3,200", split: "Equal (4)" },
  { item: "WorldLink Fiber Wi-Fi", payer: "Sita", amount: "NPR 1,500", split: "Equal (4)" },
  { item: "Bhatbhateni Groceries", payer: "Mina", amount: "NPR 2,350", split: "Custom" },
];

export default function Hero() {
  return (
    <section id="top" className="border-b border-stone-200 bg-canvas">
      <Container className="py-10 sm:py-14 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
              Shared Flat Expense Ledger
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl xl:text-6xl xl:leading-[1.08]">
              One shared book for rent, bills, and flatmates.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              RoomSplit replaces messy group chats and notebook tallies with a
              clear household ledger in NPR. Log bills with receipt photos,
              split equally or custom, and settle via eSewa, Khalti, or Cash.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button as={Link} to="/register" className="px-6">
                Create household account
              </Button>
              <Button as={Link} to="/login" variant="outline" className="px-6">
                Sign in to your flat
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-stone-200 pt-6">
              <div>
                <p className="text-xs text-stone-500">Split Modes</p>
                <p className="mt-1 text-base font-bold text-stone-900">
                  Equal &amp; Custom
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Access Control</p>
                <p className="mt-1 text-base font-bold text-stone-900">
                  Admin &amp; Member
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Proof Uploads</p>
                <p className="mt-1 text-base font-bold text-stone-900">
                  Receipts &amp; Slips
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              <img
                src={heroFlatImg}
                alt="Sunlit Kathmandu flat dining table with laptop ledger, milk tea, and groceries"
                className="h-64 w-full object-cover sm:h-80 lg:h-96"
              />

              <div className="border-t border-stone-200 p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div>
                    <p className="text-sm font-bold text-stone-900">
                      Flat 4B — Baneshwor
                    </p>
                    <p className="text-xs text-stone-500">
                      Room Code: RM4B27 • 4 Roommates
                    </p>
                  </div>
                  <span className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                    Active Ledger
                  </span>
                </div>

                <div className="mt-3 divide-y divide-stone-100 text-xs sm:text-sm">
                  {ledgerRows.map((row) => (
                    <div
                      key={row.item}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div>
                        <p className="font-medium text-stone-900">{row.item}</p>
                        <p className="text-xs text-stone-500">
                          Paid by {row.payer} • {row.split}
                        </p>
                      </div>
                      <span className="font-semibold text-stone-900">
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
