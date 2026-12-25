import { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import Select from "../components/ui/Select";
import { useAuth } from "../context/useAuth";
import { listExpenses } from "../services/expenseService";
import { formatCurrency } from "../utils/formatters";

const CATEGORY_COLORS = {
  Rent: "bg-brand-700",
  Electricity: "bg-amber-600",
  Groceries: "bg-brand-500",
  Internet: "bg-emerald-600",
  Water: "bg-sky-600",
  Other: "bg-stone-500",
};

export default function Reports() {
  const { rooms } = useAuth();
  const [roomId, setRoomId] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listExpenses({ roomId })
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
  }, [roomId]);

  const categoryTotals = Object.entries(
    expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + Number(item.amount || 0);
      return acc;
    }, {}),
  )
    .map(([category, total]) => ({
      category,
      total,
      color: CATEGORY_COLORS[category] || "bg-stone-500",
    }))
    .sort((a, b) => b.total - a.total);

  const monthlyTotals = Object.entries(
    expenses.reduce((acc, item) => {
      const monthKey = (item.expense_date || "").slice(0, 7) || "Unknown";
      acc[monthKey] = (acc[monthKey] || 0) + Number(item.amount || 0);
      return acc;
    }, {}),
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, total]) => ({ month, total }));

  const maxMonthly = Math.max(...monthlyTotals.map((m) => m.total), 1);
  const grandTotal = categoryTotals.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
            Analytics &amp; Summaries
          </p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
            Monthly Reports
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Live spending totals across months and categories from your
            recorded expenses.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <Select
            id="reportRoom"
            label="Filter by room"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          >
            <option value="">All rooms</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.room_name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <Card>
          <p className="text-sm text-stone-600">Loading spending reports...</p>
        </Card>
      ) : expenses.length === 0 ? (
        <Card>
          <p className="text-sm text-stone-600">
            No expenses found yet for this selection. Add expenses to see
            monthly charts and category totals.
          </p>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <h2 className="text-base font-bold text-stone-900">
              Household spending per month (NPR)
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Total logged expenses grouped by calendar month
            </p>

            <div className="mt-8 flex h-60 items-end justify-around gap-3 border-b border-stone-200 pb-2">
              {monthlyTotals.map((item) => {
                const heightPercent = Math.max(
                  12,
                  Math.round((item.total / maxMonthly) * 100),
                );
                return (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-[11px] font-semibold text-stone-700">
                      {Math.round(item.total).toLocaleString()}
                    </span>
                    <div
                      className="w-full max-w-16 rounded-t-lg bg-brand-600 transition-all"
                      style={{ height: `${heightPercent}%` }}
                      title={`${item.month}: ${formatCurrency(item.total)}`}
                    />
                    <span className="text-xs font-medium text-stone-700">
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-bold text-stone-900">
              Spending by category
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Grand total: {formatCurrency(grandTotal)}
            </p>

            <div className="mt-6 flex flex-col gap-4">
              {categoryTotals.map((item) => {
                const pct = grandTotal
                  ? Math.round((item.total / grandTotal) * 100)
                  : 0;
                return (
                  <div key={item.category} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-stone-800">
                        {item.category}
                      </span>
                      <span className="font-semibold text-stone-900">
                        {formatCurrency(item.total)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${Math.max(pct, 3)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
