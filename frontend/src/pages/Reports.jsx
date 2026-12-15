import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { apiRequest } from "../utils/api";
import {
  SAMPLE_CATEGORY_SPENDING,
  SAMPLE_MONTHLY_SPENDING,
} from "../utils/constants";
import { formatCurrency } from "../utils/formatters";

const CATEGORY_COLORS = {
  Rent: "bg-brand-700",
  Electricity: "bg-amber-500",
  Groceries: "bg-brand-500",
  Internet: "bg-emerald-500",
  Water: "bg-sky-500",
  Other: "bg-slate-400",
};

export default function Reports() {
  const [expenses, setExpenses] = useState([]);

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
      });
    return () => {
      active = false;
    };
  }, []);

  const hasLiveData = expenses.length > 0;

  const categoryTotals = hasLiveData
    ? Object.entries(
        expenses.reduce((acc, item) => {
          acc[item.category] = (acc[item.category] || 0) + Number(item.amount || 0);
          return acc;
        }, {}),
      )
        .map(([category, total]) => ({
          category,
          total,
          color: CATEGORY_COLORS[category] || "bg-slate-400",
        }))
        .sort((a, b) => b.total - a.total)
    : SAMPLE_CATEGORY_SPENDING;

  const monthlyTotals = hasLiveData
    ? Object.entries(
        expenses.reduce((acc, item) => {
          const monthKey = (item.expense_date || "").slice(0, 7) || "Current";
          acc[monthKey] = (acc[monthKey] || 0) + Number(item.amount || 0);
          return acc;
        }, {}),
      )
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, total]) => ({ month, total }))
    : SAMPLE_MONTHLY_SPENDING;

  const maxMonthly = Math.max(...monthlyTotals.map((m) => m.total), 1);
  const grandTotal = categoryTotals.reduce((sum, item) => sum + item.total, 0) || 1;

  return (
    <Container className="py-10">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
            Analytics &amp; Summaries
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Monthly Report
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Household spending summary by month and expense category.
          </p>
        </div>
        <Badge variant={hasLiveData ? "brand" : "neutral"}>
          {hasLiveData ? "Live backend data" : "Sample preview"}
        </Badge>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-semibold text-slate-900">
            Household spending per month (NPR)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Total logged household expenses over recent months
          </p>

          <div className="mt-8 flex h-56 items-end justify-around gap-3 border-b border-slate-200 pb-2">
            {monthlyTotals.map((item) => {
              const heightPercent = Math.max(
                10,
                Math.round((item.total / maxMonthly) * 100),
              );
              return (
                <div
                  key={item.month}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] font-semibold text-slate-600">
                    {Math.round(item.total).toLocaleString()}
                  </span>
                  <div
                    className="w-full max-w-14 rounded-t-lg bg-brand-600 transition-all"
                    style={{ height: `${heightPercent}%` }}
                    title={`${item.month}: ${formatCurrency(item.total)}`}
                  />
                  <span className="text-xs font-medium text-slate-700">
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-slate-900">
            Spending by category
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Share of total household spending ({formatCurrency(grandTotal)})
          </p>

          <div className="mt-6 flex flex-col gap-4">
            {categoryTotals.map((item) => {
              const pct = Math.round((item.total / grandTotal) * 100);
              return (
                <div key={item.category} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">
                      {item.category}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(item.total)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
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
    </Container>
  );
}
