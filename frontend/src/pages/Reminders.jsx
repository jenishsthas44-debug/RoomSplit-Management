import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import { useAuth } from "../context/useAuth";
import {
  createReminder,
  deleteReminder,
  listReminders,
  updateReminder,
} from "../services/reminderService";
import { REMINDER_REPEATS } from "../utils/constants";
import { formatCurrency } from "../utils/formatters";

function getDueBadge(dueDate, isCompleted) {
  if (isCompleted) return { variant: "success", label: "Completed" };
  const diffDays = Math.ceil(
    (new Date(`${dueDate}T00:00:00`).getTime() - Date.now()) /
      (1000 * 60 * 60 * 24),
  );
  if (diffDays <= 1) return { variant: "danger", label: "Due soon" };
  if (diffDays <= 5) return { variant: "warning", label: `Due in ${diffDays}d` };
  return { variant: "brand", label: `Due in ${diffDays}d` };
}

export default function Reminders() {
  const { user, rooms } = useAuth();
  const adminRooms = rooms.filter(
    (room) => room.role === "admin" || user?.role === "admin",
  );
  const canCreateAny = adminRooms.length > 0;

  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    roomId: adminRooms[0] ? String(adminRooms[0].id) : "",
    billName: "",
    amount: "",
    repeatType: REMINDER_REPEATS[2],
    dueDate: "",
  });

  const loadReminders = useCallback(async () => {
    const data = await listReminders();
    setReminders(Array.isArray(data.reminders) ? data.reminders : []);
  }, []);

  useEffect(() => {
    let active = true;
    listReminders()
      .then((data) => {
        if (active) {
          setReminders(Array.isArray(data.reminders) ? data.reminders : []);
        }
      })
      .catch((err) => {
        if (active) setStatusMessage({ type: "error", text: err.message });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setForm({
      roomId: adminRooms[0] ? String(adminRooms[0].id) : "",
      billName: "",
      amount: "",
      repeatType: REMINDER_REPEATS[2],
      dueDate: "",
    });
  }

  const effectiveRoomId = form.roomId || String(adminRooms[0]?.id || "");

  async function handleSubmit(e) {
    e.preventDefault();
    const numericAmount = Number(form.amount);
    if (
      (!editingId && !effectiveRoomId) ||
      form.billName.trim().length < 2 ||
      !form.dueDate ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setStatusMessage({
        type: "error",
        text: "Enter room, bill name, positive amount, and due date.",
      });
      return;
    }

    setStatusMessage(null);
    try {
      const payload = {
        room_id: Number(effectiveRoomId),
        bill_name: form.billName.trim(),
        amount: Number(numericAmount.toFixed(2)),
        repeat_type: form.repeatType,
        due_date: form.dueDate,
      };

      const data = editingId
        ? await updateReminder(editingId, payload)
        : await createReminder(payload);

      await loadReminders();
      resetForm();
      setStatusMessage({ type: "success", text: data.message });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  function handleStartEdit(item) {
    setEditingId(item.id);
    setForm({
      roomId: String(item.room_id),
      billName: item.bill_name,
      amount: String(item.amount),
      repeatType: item.repeat_type,
      dueDate: item.due_date,
    });
    setStatusMessage(null);
  }

  async function handleToggleComplete(item) {
    try {
      const data = await updateReminder(item.id, {
        is_completed: !item.is_completed,
      });
      await loadReminders();
      setStatusMessage({ type: "success", text: data.message });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  async function handleDelete(item) {
    try {
      const data = await deleteReminder(item.id);
      await loadReminders();
      if (editingId === item.id) resetForm();
      setStatusMessage({ type: "success", text: data.message });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-3 border-b border-stone-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
            Admin Schedule CRUD
          </p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
            Bill Reminders
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Roommates view upcoming due dates. Room Admins create, edit, mark
            completed, or delete recurring reminders.
          </p>
        </div>

        <Badge variant={canCreateAny ? "brand" : "neutral"}>
          {canCreateAny ? "Room Admin (Full CRUD)" : "Member (Read only)"}
        </Badge>
      </div>

      <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>

      {rooms.length === 0 ? (
        <Card>
          <p className="text-sm text-stone-600">
            Create or join a room on{" "}
            <Link
              to="/rooms"
              className="font-semibold text-brand-700 hover:underline"
            >
              Rooms &amp; Members
            </Link>{" "}
            to manage household reminders.
          </p>
        </Card>
      ) : canCreateAny ? (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">
              {editingId ? "Edit Bill Reminder" : "Add Bill Reminder"}
            </h2>
            {editingId && (
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancel edit
              </Button>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
          >
            <Select
              id="remRoom"
              label="Room"
              value={form.roomId || String(adminRooms[0]?.id || "")}
              disabled={Boolean(editingId)}
              onChange={(e) => setForm((p) => ({ ...p, roomId: e.target.value }))}
            >
              {adminRooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.room_name}
                </option>
              ))}
            </Select>

            <Input
              id="billName"
              label="Bill name"
              placeholder="WorldLink Internet"
              value={form.billName}
              onChange={(e) =>
                setForm((p) => ({ ...p, billName: e.target.value }))
              }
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
              id="billRepeat"
              label="Repeats"
              value={form.repeatType}
              onChange={(e) =>
                setForm((p) => ({ ...p, repeatType: e.target.value }))
              }
            >
              {REMINDER_REPEATS.map((repeat) => (
                <option key={repeat} value={repeat}>
                  {repeat}
                </option>
              ))}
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

            <div className="lg:col-span-5">
              <Button type="submit">
                {editingId ? "Update reminder" : "Create reminder"}
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card>
          <p className="text-sm text-stone-600">
            RBAC notice: Only Room Admins can add, edit, or delete bill
            reminders.
          </p>
        </Card>
      )}

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-stone-600">Loading reminders...</p>
        ) : reminders.length === 0 ? (
          <p className="p-6 text-sm text-stone-600">
            No bill reminders scheduled yet.
          </p>
        ) : (
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-stone-200 bg-canvas text-xs font-semibold tracking-wide text-stone-500 uppercase">
              <tr>
                <th className="px-4 py-3">Bill</th>
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Repeats</th>
                <th className="px-4 py-3">Due date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {reminders.map((item) => {
                const isAdmin =
                  item.my_role === "admin" || user?.role === "admin";
                const badge = getDueBadge(item.due_date, item.is_completed);

                return (
                  <tr key={item.id}>
                    <td className="px-4 py-3.5 font-medium text-stone-900">
                      {item.bill_name}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">
                      {item.room_name}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-stone-900">
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">
                      {item.repeat_type}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">
                      {item.due_date}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {isAdmin ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            className="min-h-9 px-2.5 text-xs"
                            onClick={() => handleToggleComplete(item)}
                          >
                            {item.is_completed ? "Reopen" : "Mark done"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            className="min-h-9 px-2.5 text-xs"
                            onClick={() => handleStartEdit(item)}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            className="min-h-9 px-2.5 text-xs text-red-600 hover:bg-red-50"
                            onClick={() => handleDelete(item)}
                          >
                            Delete
                          </Button>
                        </div>
                      ) : (
                        <Badge variant="neutral">Admin only</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
