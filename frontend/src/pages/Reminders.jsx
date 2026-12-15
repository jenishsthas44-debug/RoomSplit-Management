import { useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Badge from "../components/ui/Badge";
import Alert from "../components/ui/Alert";
import { useAuth } from "../context/useAuth";
import { SAMPLE_REMINDERS } from "../utils/constants";
import { formatCurrency } from "../utils/formatters";

function getDueBadge(daysLeft) {
  if (daysLeft <= 1) return { variant: "danger", label: "Due tomorrow" };
  if (daysLeft <= 5) {
    return { variant: "warning", label: `Due in ${daysLeft} days` };
  }
  return { variant: "success", label: `Due in ${daysLeft} days` };
}

export default function Reminders() {
  const { user, rooms } = useAuth();
  const isAdmin =
    user?.role === "admin" || rooms.some((room) => room.role === "admin");

  const [reminders, setReminders] = useState(SAMPLE_REMINDERS);
  const [form, setForm] = useState({
    bill: "",
    amount: "",
    repeats: "Monthly",
    dueDate: "",
  });
  const [statusMessage, setStatusMessage] = useState(null);

  function handleAddReminder(e) {
    e.preventDefault();
    if (!isAdmin) {
      setStatusMessage({
        type: "error",
        text: "Only a Room Admin can create or remove bill reminders.",
      });
      return;
    }

    const numericAmount = Number(form.amount);
    if (!form.bill.trim() || !form.dueDate || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setStatusMessage({
        type: "error",
        text: "Enter bill name, positive amount, and due date.",
      });
      return;
    }

    const diffMs = new Date(form.dueDate).getTime() - Date.now();
    const daysLeft = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    setReminders((prev) => [
      {
        id: Date.now(),
        bill: form.bill.trim(),
        amount: numericAmount,
        repeats: form.repeats,
        dueDate: form.dueDate,
        daysLeft,
      },
      ...prev,
    ]);
    setForm({ bill: "", amount: "", repeats: "Monthly", dueDate: "" });
    setStatusMessage({
      type: "success",
      text: "Bill reminder added (UI prototype preview).",
    });
  }

  function handleDeleteReminder(id) {
    if (!isAdmin) return;
    setReminders((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <Container className="py-10">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
            Extra Feature
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Bill Reminders
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Stay ahead of recurring rent, electricity, internet, and water bills.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isAdmin ? "brand" : "neutral"}>
            {isAdmin ? "Room Admin (Can manage)" : "Member (Read only)"}
          </Badge>
          <Badge variant="neutral">Static / UI Prototype</Badge>
        </div>
      </div>

      <div className="mt-6">
        <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>
      </div>

      {isAdmin ? (
        <Card className="mt-6">
          <h2 className="text-base font-semibold text-slate-900">
            Add reminder
          </h2>
          <form
            onSubmit={handleAddReminder}
            className="mt-4 grid gap-3 sm:grid-cols-5 sm:items-end"
          >
            <Input
              id="billName"
              label="Bill"
              placeholder="Internet (WorldLink)"
              value={form.bill}
              onChange={(e) => setForm((p) => ({ ...p, bill: e.target.value }))}
            />
            <Input
              id="billAmount"
              type="number"
              min="1"
              step="0.01"
              label="Amount (NPR)"
              placeholder="1500"
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
            />
            <Select
              id="billRepeats"
              label="Repeats"
              value={form.repeats}
              onChange={(e) =>
                setForm((p) => ({ ...p, repeats: e.target.value }))
              }
            >
              <option value="Monthly">Monthly</option>
              <option value="Every 2 weeks">Every 2 weeks</option>
              <option value="Weekly">Weekly</option>
            </Select>
            <Input
              id="billDue"
              type="date"
              label="Due date"
              value={form.dueDate}
              onChange={(e) =>
                setForm((p) => ({ ...p, dueDate: e.target.value }))
              }
            />
            <Button type="submit">Add reminder</Button>
          </form>
        </Card>
      ) : (
        <Card className="mt-6">
          <p className="text-sm text-slate-600">
            RBAC notice: Create a room on your Dashboard to become a Room Admin
            and manage recurring bill reminders.
          </p>
        </Card>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3">Bill</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Repeats</th>
              <th className="px-4 py-3">Due date</th>
              <th className="px-4 py-3">Status</th>
              {isAdmin && <th className="px-4 py-3 text-right">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reminders.map((item) => {
              const badge = getDueBadge(item.daysLeft);
              return (
                <tr key={item.id}>
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {item.bill}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">
                    {formatCurrency(item.amount)}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{item.repeats}</td>
                  <td className="px-4 py-3.5 text-slate-600">{item.dueDate}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        className="min-h-9 px-3 text-xs text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteReminder(item.id)}
                      >
                        Remove
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Container>
  );
}
