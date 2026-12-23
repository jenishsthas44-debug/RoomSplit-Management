import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ExpenseFilters from "../components/expenses/ExpenseFilters";
import ExpenseForm from "../components/expenses/ExpenseForm";
import ExpenseTable from "../components/expenses/ExpenseTable";
import { useAuth } from "../context/useAuth";
import { resolveAssetUrl } from "../services/api";
import {
  deleteExpense,
  getExpense,
  listExpenses,
} from "../services/expenseService";
import { formatCurrency } from "../utils/formatters";

export default function Expenses() {
  const { user, rooms } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    roomId: "",
    category: "",
  });

  const [editingData, setEditingData] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadExpenses = useCallback(async (activeFilters) => {
    const data = await listExpenses(activeFilters);
    return Array.isArray(data.expenses) ? data.expenses : [];
  }, []);

  useEffect(() => {
    let active = true;
    loadExpenses(filters)
      .then((rows) => {
        if (active) setExpenses(rows);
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
  }, [filters, loadExpenses]);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleResetFilters() {
    setFilters({ search: "", roomId: "", category: "" });
  }

  async function handleViewDetails(expenseId) {
    if (selectedDetail?.expense?.id === expenseId) {
      setSelectedDetail(null);
      return;
    }

    try {
      const data = await getExpense(expenseId);
      setSelectedDetail(data);
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  async function handleStartEdit(expense) {
    try {
      const data = await getExpense(expense.id);
      setEditingData({ expense: data.expense, shares: data.shares || [] });
      setSelectedDetail(null);
      setStatusMessage(null);
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  async function handleDelete(expense) {
    setDeletingId(expense.id);
    setStatusMessage(null);
    try {
      await deleteExpense(expense.id);
      const rows = await loadExpenses(filters);
      setExpenses(rows);
      if (selectedDetail?.expense?.id === expense.id) {
        setSelectedDetail(null);
      }
      if (editingData?.expense?.id === expense.id) {
        setEditingData(null);
      }
      setStatusMessage({
        type: "success",
        text: `Deleted expense "${expense.title}".`,
      });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSaved(data) {
    setEditingData(null);
    const rows = await loadExpenses(filters);
    setExpenses(rows);
    setStatusMessage({
      type: "success",
      text: data.message || "Expense updated successfully.",
    });
  }

  const totalSpent = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );
  const adminRoomCount = rooms.filter((r) => r.role === "admin").length;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
            Expense Ledger &amp; Receipts
          </p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
            Expense History
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            All roommates can add and view expenses with receipt attachments.
            Room Admins can edit or delete entries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={adminRoomCount > 0 || user?.role === "admin" ? "brand" : "neutral"}>
            {adminRoomCount > 0 || user?.role === "admin"
              ? "Admin permissions active"
              : "Member (Create & View)"}
          </Badge>
          <Button as={Link} to="/expenses/new">
            Add expense
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
            Filtered Total
          </p>
          <p className="mt-2 text-2xl font-bold text-stone-900">
            {formatCurrency(totalSpent)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Across {expenses.length}{" "}
            {expenses.length === 1 ? "expense" : "expenses"}
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
            Role-Based Access Control
          </p>
          <p className="mt-2 text-sm font-semibold text-stone-900">
            Members: Add &amp; Retrieve • Room Admins: Add, Retrieve, Update &amp;
            Delete
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Receipt files (JPG, PNG, WebP, PDF) are uploaded to the backend.
          </p>
        </Card>
      </div>

      <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>

      {editingData && (
        <Card className="border-brand-500">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                Edit Expense: {editingData.expense.title}
              </h2>
              <p className="text-xs text-stone-500">
                Room Admin update — shares recalculate automatically.
              </p>
            </div>
            <Badge variant="brand">Room Admin</Badge>
          </div>
          <ExpenseForm
            rooms={rooms}
            currentUserId={user?.id}
            initialExpense={editingData.expense}
            initialShares={editingData.shares}
            onSaved={handleSaved}
            onCancel={() => setEditingData(null)}
          />
        </Card>
      )}

      <ExpenseFilters
        rooms={rooms}
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {loading ? (
        <Card>
          <p className="text-sm text-stone-600">Loading expenses...</p>
        </Card>
      ) : rooms.length === 0 ? (
        <Card>
          <p className="text-sm text-stone-600">
            Join or create a room on{" "}
            <Link
              to="/rooms"
              className="font-semibold text-brand-700 hover:underline"
            >
              Rooms &amp; Members
            </Link>{" "}
            first to start adding household expenses.
          </p>
        </Card>
      ) : (
        <ExpenseTable
          expenses={expenses}
          currentUserRole={user?.role}
          onViewDetails={handleViewDetails}
          onEdit={handleStartEdit}
          onDelete={handleDelete}
          deletingId={deletingId}
        />
      )}

      {selectedDetail && (
        <Card>
          <div className="flex flex-col gap-2 border-b border-stone-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-stone-900">
                Split Breakdown — {selectedDetail.expense.title}
              </h2>
              <p className="text-xs text-stone-500">
                Paid by {selectedDetail.expense.paid_by_name} on{" "}
                {selectedDetail.expense.expense_date} •{" "}
                {formatCurrency(selectedDetail.expense.amount)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {selectedDetail.expense.receipt_url && (
                <a
                  href={resolveAssetUrl(selectedDetail.expense.receipt_url)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-brand-700 underline"
                >
                  Open receipt file
                </a>
              )}
              <Button
                type="button"
                variant="ghost"
                onClick={() => setSelectedDetail(null)}
              >
                Close
              </Button>
            </div>
          </div>

          {selectedDetail.expense.notes && (
            <p className="mt-3 text-sm text-stone-600">
              Note: {selectedDetail.expense.notes}
            </p>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(selectedDetail.shares || []).map((share) => (
              <div
                key={share.id}
                className="flex items-center justify-between rounded-xl border border-stone-200 bg-canvas px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    {share.full_name}
                  </p>
                  <p className="text-xs text-stone-500">{share.email}</p>
                </div>
                <span className="text-sm font-bold text-brand-700">
                  {formatCurrency(share.share_amount)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
