import { useEffect, useState } from "react";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Select from "../ui/Select";
import { resolveAssetUrl } from "../../services/api";
import { createExpense, updateExpense } from "../../services/expenseService";
import { getRoomDetails } from "../../services/roomService";
import { EXPENSE_CATEGORIES } from "../../utils/constants";
import { formatCurrency } from "../../utils/formatters";
import { validateExpenseForm } from "../../utils/validators";

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function ExpenseForm({
  rooms,
  currentUserId,
  initialExpense = null,
  initialShares = [],
  onSaved,
  onCancel,
}) {
  const isEditing = Boolean(initialExpense);
  const defaultRoomId = initialExpense
    ? String(initialExpense.room_id)
    : rooms[0]
      ? String(rooms[0].id)
      : "";

  const [form, setForm] = useState({
    roomId: defaultRoomId,
    title: initialExpense?.title || "",
    amount: initialExpense ? String(initialExpense.amount) : "",
    category: initialExpense?.category || "Electricity",
    paidBy: initialExpense
      ? String(initialExpense.paid_by)
      : String(currentUserId || ""),
    expenseDate: initialExpense?.expense_date || getTodayIso(),
    splitType: initialExpense?.split_type || "equal",
    notes: initialExpense?.notes || "",
  });

  const [attachmentFile, setAttachmentFile] = useState(null);
  const [members, setMembers] = useState([]);
  const [customShares, setCustomShares] = useState(() => {
    const initial = {};
    for (const share of initialShares) {
      initial[share.user_id] = String(share.share_amount);
    }
    return initial;
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!form.roomId) return undefined;
    let active = true;

    getRoomDetails(form.roomId)
      .then((data) => {
        if (!active) return;
        const loadedMembers = Array.isArray(data.members) ? data.members : [];
        setMembers(loadedMembers);
        setForm((prev) => {
          const validPayer = loadedMembers.some(
            (m) => String(m.id) === String(prev.paidBy),
          );
          return validPayer
            ? prev
            : {
                ...prev,
                paidBy: String(loadedMembers[0]?.id || currentUserId || ""),
              };
        });
      })
      .catch(() => {
        if (active) setMembers([]);
      });

    return () => {
      active = false;
    };
  }, [form.roomId, currentUserId]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setStatusMessage(null);
  }

  function handleShareChange(userId, value) {
    setCustomShares((prev) => ({ ...prev, [userId]: value }));
    setStatusMessage(null);
  }

  const numericAmount = Number(form.amount);
  const perPersonEqual =
    Number.isFinite(numericAmount) && numericAmount > 0 && members.length > 0
      ? numericAmount / members.length
      : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateExpenseForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatusMessage({
        type: "error",
        text: "Please correct the highlighted expense fields.",
      });
      return;
    }

    const body = new FormData();
    body.append("room_id", String(Number(form.roomId)));
    body.append("title", form.title.trim());
    body.append("amount", String(Number(Number(form.amount).toFixed(2))));
    body.append("category", form.category);
    if (form.paidBy) {
      body.append("paid_by", String(Number(form.paidBy)));
    }
    body.append("expense_date", form.expenseDate);
    body.append("split_type", form.splitType);
    body.append("notes", form.notes.trim());

    if (form.splitType === "custom") {
      const shareList = members.map((member) => ({
        user_id: member.id,
        share_amount: Number(customShares[member.id] || 0),
      }));
      body.append("shares", JSON.stringify(shareList));
    }

    if (attachmentFile) {
      body.append("attachment", attachmentFile);
    }

    setSubmitting(true);
    setStatusMessage(null);
    try {
      const data = isEditing
        ? await updateExpense(initialExpense.id, body)
        : await createExpense(body);

      if (onSaved) {
        onSaved(data);
      }
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  const existingReceiptUrl = resolveAssetUrl(initialExpense?.receipt_url);

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          id="roomId"
          name="roomId"
          label="Household Room"
          value={form.roomId}
          onChange={handleChange}
          disabled={isEditing}
          error={errors.roomId}
        >
          <option value="">Select a room</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.room_name} ({room.room_code})
            </option>
          ))}
        </Select>

        <Input
          id="title"
          name="title"
          label="Title"
          placeholder="Electricity bill - Poush"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          id="amount"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          label="Amount (NPR)"
          placeholder="3200"
          value={form.amount}
          onChange={handleChange}
          error={errors.amount}
        />

        <Select
          id="category"
          name="category"
          label="Category"
          value={form.category}
          onChange={handleChange}
          error={errors.category}
        >
          {EXPENSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>

        <Input
          id="expenseDate"
          name="expenseDate"
          type="date"
          label="Date"
          value={form.expenseDate}
          onChange={handleChange}
          error={errors.expenseDate}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          id="paidBy"
          name="paidBy"
          label="Paid by"
          value={form.paidBy}
          onChange={handleChange}
        >
          {members.length === 0 ? (
            <option value={currentUserId || ""}>You</option>
          ) : (
            members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.full_name}
              </option>
            ))
          )}
        </Select>

        <Input
          id="notes"
          name="notes"
          label="Notes (optional)"
          placeholder="Meter reading or shop note"
          value={form.notes}
          onChange={handleChange}
        />
      </div>

      <div>
        <span className="text-sm font-medium text-stone-700">Split method</span>
        <div className="mt-1.5 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant={form.splitType === "equal" ? "primary" : "outline"}
            onClick={() =>
              setForm((prev) => ({ ...prev, splitType: "equal" }))
            }
          >
            Equal
          </Button>
          <Button
            type="button"
            variant={form.splitType === "custom" ? "primary" : "outline"}
            onClick={() =>
              setForm((prev) => ({ ...prev, splitType: "custom" }))
            }
          >
            Custom
          </Button>
          {form.splitType === "equal" && perPersonEqual > 0 && (
            <span className="text-xs font-medium text-stone-600">
              = {formatCurrency(perPersonEqual)} each ({members.length}{" "}
              {members.length === 1 ? "roommate" : "roommates"})
            </span>
          )}
        </div>
      </div>

      {form.splitType === "custom" && members.length > 0 && (
        <div className="rounded-xl border border-stone-200 bg-canvas p-4">
          <p className="text-xs font-semibold text-stone-700 uppercase">
            Custom roommate shares (NPR)
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <Input
                key={member.id}
                id={`share-${member.id}`}
                type="number"
                min="0"
                step="0.01"
                label={member.full_name}
                placeholder="0.00"
                value={customShares[member.id] ?? ""}
                onChange={(e) => handleShareChange(member.id, e.target.value)}
              />
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-stone-200 bg-canvas p-4">
        <label
          htmlFor="receiptAttachment"
          className="block text-sm font-medium text-stone-800"
        >
          Bill receipt or photo (optional)
        </label>
        <input
          id="receiptAttachment"
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
          className="mt-2 block w-full text-xs text-stone-600 file:mr-3 file:rounded-lg file:border file:border-stone-300 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-stone-800 hover:file:bg-stone-100"
        />
        <p className="mt-1.5 text-xs text-stone-500">
          Supports JPG, PNG, WebP, or PDF up to 5 MB.
          {existingReceiptUrl && (
            <>
              {" "}
              Current receipt:{" "}
              <a
                href={existingReceiptUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-brand-700 underline"
              >
                View file
              </a>
            </>
          )}
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting
            ? isEditing
              ? "Updating..."
              : "Saving..."
            : isEditing
              ? "Update expense"
              : "Save expense"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
