import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../utils/api";
import { formatCurrency } from "../utils/formatters";

const SAMPLE_BALANCES = [
  { id: 1, name: "Bikash Thapa", status: "owes you", amount: 1450 },
  { id: 2, name: "Sita Gurung", status: "owes you", amount: 900 },
  { id: 3, name: "Mina Shrestha", status: "owes you", amount: 850 },
];

export default function Balances() {
  const { user, rooms } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest("/api/expenses")
      .then((data) => {
        if (active) {
          setExpenses(Array.isArray(data.expenses) ? data.expenses : []);
        }
      })
      .catch(() => {
        if (active) setExpenses([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeRoom = rooms[0] || null;
  const hasLiveExpenses = expenses.length > 0;
  const liveTotalSpent = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );
  const livePaidByYou = expenses
    .filter((item) => item.paid_by === user?.id)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const memberCount = activeRoom?.member_count || 4;
  const estimatedYouAreOwed = hasLiveExpenses
    ? Math.max(0, livePaidByYou - liveTotalSpent / memberCount)
    : 3200;
  const estimatedYouOwe = hasLiveExpenses
    ? Math.max(0, liveTotalSpent / memberCount - livePaidByYou)
    : 0;

  return (
    <Container className="py-10">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
            Balance Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {activeRoom ? activeRoom.room_name : "Flat 4B - Baneshwor"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {activeRoom
              ? `Room code: ${activeRoom.room_code} • ${activeRoom.member_count} ${
                  activeRoom.member_count === 1 ? "roommate" : "roommates"
                }`
              : "Preview layout • Create or join a room on your Dashboard"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {!hasLiveExpenses && <Badge variant="neutral">Sample preview</Badge>}
          <Button as={Link} to="/expenses/new">
            Add expense
          </Button>
        </div>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Spent this month
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(hasLiveExpenses ? liveTotalSpent : 33500)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {loading
              ? "Calculating..."
              : hasLiveExpenses
                ? `From ${expenses.length} recorded expenses`
                : "Sample monthly total"}
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            You are owed
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {formatCurrency(estimatedYouAreOwed)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Net receivable from roommates
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            You owe
          </p>
          <p className="mt-2 text-2xl font-bold text-rose-700">
            {formatCurrency(estimatedYouOwe)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Outstanding payable share
          </p>
        </Card>
      </section>

      <Card className="mt-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-lg font-semibold text-slate-900">Who owes whom</h2>
          <Button as={Link} to="/settlements" variant="ghost">
            View settlements
          </Button>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {SAMPLE_BALANCES.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-slate-900">{entry.name}</p>
                <p className="text-xs text-slate-500">
                  {entry.status} {user?.full_name || "you"}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-rose-600">
                  {formatCurrency(entry.amount)}
                </span>
                <Button as={Link} to="/settlements" variant="outline" className="min-h-9 px-3 text-xs">
                  Settle up
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </Container>
  );
}
