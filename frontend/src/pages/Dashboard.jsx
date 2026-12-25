import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { useAuth } from "../context/useAuth";
import { listExpenses } from "../services/expenseService";
import { listReminders } from "../services/reminderService";
import { listSettlements } from "../services/settlementService";
import {
  formatCurrency,
  formatDateTime,
  formatRole,
} from "../utils/formatters";
import householdBannerImg from "../assets/images/household-banner.jpg";

export default function Dashboard() {
  const { user, rooms } = useAuth();
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [pendingSettlements, setPendingSettlements] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      listExpenses().catch(() => ({ expenses: [] })),
      listReminders().catch(() => ({ reminders: [] })),
      listSettlements({ status: "Pending" }).catch(() => ({ settlements: [] })),
    ]).then(([expRes, remRes, setRes]) => {
      if (!active) return;
      setRecentExpenses((expRes.expenses || []).slice(0, 4));
      setReminders((remRes.reminders || []).slice(0, 4));
      setPendingSettlements(setRes.settlements || []);
    });
    return () => {
      active = false;
    };
  }, []);

  const totalSpent = recentExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  return (
    <div className="w-full space-y-6">
      <div className="grid overflow-hidden rounded-2xl border border-stone-200 bg-white lg:grid-cols-12">
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar
              src={user?.profile_picture}
              name={user?.full_name}
              size="xl"
            />
            <div>
              <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
                Account Overview
              </p>
              <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
                {user?.full_name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-stone-600">
                <Badge variant="brand">{formatRole(user?.role)}</Badge>
                <span>•</span>
                <span>{user?.email}</span>
              </div>
            </div>
          </div>

          <dl className="mt-6 grid gap-4 border-t border-stone-200 pt-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-stone-500 uppercase">
                User Name
              </dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                {user?.full_name}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500 uppercase">
                Role
              </dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                {formatRole(user?.role)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500 uppercase">
                Created Date &amp; Time
              </dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                {formatDateTime(user?.created_at)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="border-t border-stone-200 lg:col-span-4 lg:border-t-0 lg:border-l">
          <img
            src={householdBannerImg}
            alt="RoomSplit household keys and ledger notebook"
            className="h-48 w-full object-cover lg:h-full"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-xs font-semibold text-stone-500 uppercase">
            Joined Households
          </p>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {rooms.length}
          </p>
          <Link
            to="/rooms"
            className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline"
          >
            Manage rooms &amp; members &rarr;
          </Link>
        </Card>

        <Card>
          <p className="text-xs font-semibold text-stone-500 uppercase">
            Recent Expenses Total
          </p>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {formatCurrency(totalSpent)}
          </p>
          <Link
            to="/expenses"
            className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline"
          >
            Open expense ledger &rarr;
          </Link>
        </Card>

        <Card>
          <p className="text-xs font-semibold text-stone-500 uppercase">
            Pending Settlements
          </p>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {pendingSettlements.length}
          </p>
          <Link
            to="/settlements"
            className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline"
          >
            Review settlements &rarr;
          </Link>
        </Card>

        <Card>
          <p className="text-xs font-semibold text-stone-500 uppercase">
            Upcoming Reminders
          </p>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {reminders.length}
          </p>
          <Link
            to="/reminders"
            className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline"
          >
            View due dates &rarr;
          </Link>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <h2 className="text-base font-bold text-stone-900">
              Recent Household Expenses
            </h2>
            <Button as={Link} to="/expenses/new" variant="outline" className="min-h-9 px-3 text-xs">
              Add expense
            </Button>
          </div>

          {recentExpenses.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              No expenses logged yet. Create or join a room to start adding
              bills.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-stone-100">
              {recentExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-semibold text-stone-900">
                      {expense.title}
                    </p>
                    <p className="text-xs text-stone-500">
                      {expense.room_name} • Paid by {expense.paid_by_name} •{" "}
                      {expense.expense_date}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-stone-900">
                    {formatCurrency(expense.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="xl:col-span-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <h2 className="text-base font-bold text-stone-900">
              Profile &amp; Workspace Shortcuts
            </h2>
            <Link
              to="/profile"
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              Edit profile
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            <div className="rounded-lg border border-stone-200 bg-canvas p-3.5 text-xs text-stone-600">
              <p className="font-semibold text-stone-900">
                Profile Picture Status
              </p>
              <p className="mt-1">
                {user?.profile_picture
                  ? "Profile photo uploaded and visible to roommates."
                  : user?.role === "admin"
                    ? "Optional for Admin accounts. You can add one anytime from Profile."
                    : "Mandatory photo missing — please upload in Profile."}
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <Button as={Link} to="/balances" variant="outline" className="w-full">
                Live Balances
              </Button>
              <Button as={Link} to="/reports" variant="outline" className="w-full">
                Monthly Reports
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
