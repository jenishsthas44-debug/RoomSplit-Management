import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import { useAuth } from "../context/useAuth";
import { resolveAssetUrl } from "../services/api";
import { getRoomDetails } from "../services/roomService";
import {
  createSettlement,
  deleteSettlement,
  listSettlements,
  updateSettlement,
} from "../services/settlementService";
import { PAYMENT_METHODS } from "../utils/constants";
import { formatCurrency } from "../utils/formatters";

export default function Settlements() {
  const { user, rooms } = useAuth();
  const [settlements, setSettlements] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [attachmentFile, setAttachmentFile] = useState(null);

  const [form, setForm] = useState({
    roomId: rooms[0] ? String(rooms[0].id) : "",
    toUser: "",
    amount: "",
    paymentMethod: PAYMENT_METHODS[0],
    status: "Pending",
    settledOn: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  const loadSettlements = useCallback(async () => {
    const data = await listSettlements();
    setSettlements(Array.isArray(data.settlements) ? data.settlements : []);
  }, []);

  useEffect(() => {
    let active = true;
    listSettlements()
      .then((data) => {
        if (active) {
          setSettlements(
            Array.isArray(data.settlements) ? data.settlements : [],
          );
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

  useEffect(() => {
    const targetRoomId = form.roomId || (rooms[0] ? String(rooms[0].id) : "");
    if (!targetRoomId) return undefined;

    let active = true;
    getRoomDetails(targetRoomId)
      .then((data) => {
        if (!active) return;
        const loaded = Array.isArray(data.members) ? data.members : [];
        setMembers(loaded);
        const firstOther = loaded.find((m) => m.id !== user?.id) || loaded[0];
        setForm((prev) => ({
          ...prev,
          roomId: prev.roomId || targetRoomId,
          toUser:
            prev.toUser && loaded.some((m) => String(m.id) === String(prev.toUser))
              ? prev.toUser
              : firstOther
                ? String(firstOther.id)
                : "",
        }));
      })
      .catch(() => {
        if (active) setMembers([]);
      });
    return () => {
      active = false;
    };
  }, [form.roomId, rooms, user?.id]);

  function resetForm() {
    const firstOther = members.find((m) => m.id !== user?.id) || members[0];
    setEditingId(null);
    setAttachmentFile(null);
    setForm((prev) => ({
      ...prev,
      toUser: firstOther ? String(firstOther.id) : "",
      amount: "",
      paymentMethod: PAYMENT_METHODS[0],
      status: "Pending",
      settledOn: new Date().toISOString().slice(0, 10),
      notes: "",
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const numericAmount = Number(form.amount);
    if (!form.roomId || !form.toUser || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setStatusMessage({
        type: "error",
        text: "Select a room, recipient roommate, and positive amount.",
      });
      return;
    }

    const body = new FormData();
    body.append("room_id", form.roomId);
    body.append("to_user", form.toUser);
    body.append("amount", String(Number(numericAmount.toFixed(2))));
    body.append("payment_method", form.paymentMethod);
    body.append("status", form.status);
    body.append("settled_on", form.settledOn);
    body.append("notes", form.notes.trim());
    if (attachmentFile) {
      body.append("attachment", attachmentFile);
    }

    setStatusMessage(null);
    try {
      const data = editingId
        ? await updateSettlement(editingId, body)
        : await createSettlement(body);
      await loadSettlements();
      resetForm();
      setStatusMessage({
        type: "success",
        text: data.message,
      });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  function handleStartEdit(item) {
    setEditingId(item.id);
    setAttachmentFile(null);
    setForm({
      roomId: String(item.room_id),
      toUser: String(item.to_user),
      amount: String(item.amount),
      paymentMethod: item.payment_method,
      status: item.status,
      settledOn: item.settled_on,
      notes: item.notes || "",
    });
    setStatusMessage(null);
  }

  async function handleTogglePaid(item) {
    const nextStatus = item.status === "Paid" ? "Pending" : "Paid";
    try {
      const data = await updateSettlement(item.id, { status: nextStatus });
      await loadSettlements();
      setStatusMessage({ type: "success", text: data.message });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  async function handleDelete(item) {
    try {
      const data = await deleteSettlement(item.id);
      await loadSettlements();
      if (editingId === item.id) resetForm();
      setStatusMessage({ type: "success", text: data.message });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
          User &amp; Admin Settlement CRUD
        </p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
          Settlements &amp; Payment Proofs
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Log payments made between roommates, attach eSewa/Khalti receipt
          screenshots, and update or remove records.
        </p>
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
            before logging settlements.
          </p>
        </Card>
      ) : (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">
              {editingId ? "Update Settlement" : "Record New Settlement"}
            </h2>
            {editingId && (
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancel edit
              </Button>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <Select
              id="settleRoom"
              label="Room"
              value={form.roomId}
              disabled={Boolean(editingId)}
              onChange={(e) =>
                setForm((p) => ({ ...p, roomId: e.target.value, toUser: "" }))
              }
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.room_name}
                </option>
              ))}
            </Select>

            <Select
              id="toUser"
              label="Paid to (recipient)"
              value={form.toUser}
              onChange={(e) => setForm((p) => ({ ...p, toUser: e.target.value }))}
            >
              {members.filter((m) => m.id !== user?.id).length === 0 ? (
                <option value="">No other roommates in this room yet</option>
              ) : (
                members
                  .filter((m) => m.id !== user?.id)
                  .map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.full_name}
                    </option>
                  ))
              )}
            </Select>

            <Input
              id="settleAmount"
              type="number"
              min="1"
              step="0.01"
              label="Amount (NPR)"
              placeholder="1450"
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
            />

            <Select
              id="settleMethod"
              label="Payment method"
              value={form.paymentMethod}
              onChange={(e) =>
                setForm((p) => ({ ...p, paymentMethod: e.target.value }))
              }
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </Select>

            <Select
              id="settleStatus"
              label="Status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
            </Select>

            <Input
              id="settledOn"
              type="date"
              label="Date"
              value={form.settledOn}
              onChange={(e) =>
                setForm((p) => ({ ...p, settledOn: e.target.value }))
              }
            />

            <div className="sm:col-span-2">
              <Input
                id="settleNotes"
                label="Notes (optional)"
                placeholder="eSewa ref or cash handover"
                value={form.notes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </div>

            <div>
              <label
                htmlFor="proofAttachment"
                className="mb-1.5 block text-sm font-medium text-stone-700"
              >
                Payment screenshot / proof
              </label>
              <input
                id="proofAttachment"
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-stone-600 file:mr-3 file:rounded-lg file:border file:border-stone-300 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-stone-800 hover:file:bg-stone-100"
              />
            </div>

            <div className="flex items-end lg:col-span-3">
              <Button type="submit">
                {editingId ? "Save settlement changes" : "Record settlement"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-stone-600">Loading settlements...</p>
        ) : settlements.length === 0 ? (
          <p className="p-6 text-sm text-stone-600">
            No settlements recorded yet.
          </p>
        ) : (
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-stone-200 bg-canvas text-xs font-semibold tracking-wide text-stone-500 uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">From &rarr; To</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Proof</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {settlements.map((item) => {
                const canManage =
                  item.my_role === "admin" ||
                  user?.role === "admin" ||
                  item.from_user === user?.id ||
                  item.to_user === user?.id;
                const proofUrl = resolveAssetUrl(item.proof_url);

                return (
                  <tr key={item.id}>
                    <td className="px-4 py-3.5 text-stone-600">
                      {item.settled_on}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">
                      {item.room_name}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-stone-900">
                      {item.from_user_name} &rarr; {item.to_user_name}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-stone-900">
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">
                      {item.payment_method}
                    </td>
                    <td className="px-4 py-3.5">
                      {proofUrl ? (
                        <a
                          href={proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-brand-700 underline"
                        >
                          View proof
                        </a>
                      ) : (
                        <span className="text-xs text-stone-400">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={item.status === "Paid" ? "success" : "warning"}>
                        {item.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      {canManage ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            className="min-h-9 px-2.5 text-xs"
                            onClick={() => handleTogglePaid(item)}
                          >
                            Mark {item.status === "Paid" ? "Pending" : "Paid"}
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
                        <div className="text-right">
                          <Badge variant="neutral">Read only</Badge>
                        </div>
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
