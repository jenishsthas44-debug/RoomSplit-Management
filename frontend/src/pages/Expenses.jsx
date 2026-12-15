import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import ExpenseFilters from "../components/expenses/ExpenseFilters";
import ExpenseTable from "../components/expenses/ExpenseTable";
import ExpenseForm from "../components/expenses/ExpenseForm";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../utils/api";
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
    const params = new URLSearchParams();
    if (activeFilters.roomId) params.set("roomId", activeFilters.roomId);
    if (activeFilters.category) params.set("category", activeFilters.category);
    if (activeFilters.search.trim()) {
      params.set("search", activeFilters.search.trim());
    }
    const query = params.toString();
    const data = await apiRequest(`/api/expenses${query ? `?${query}` : ""}`);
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
      const data = await apiRequest(`/api/expenses/${expenseId}`);
      setSelectedDetail(data);
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  async function handleStartEdit(expense) {
    try {
      const data = await apiRequest(`/api/expenses/${expense.id}`);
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
      await apiRequest(`/api/expenses/${expense.id}`, { method: "DELETE" });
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

  const totalSpent = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const adminRoomCount = rooms.filter((r) => r.role === "admin").length;

  return (
    <Container className="py-10">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
            Expense Management (CRUD &amp; RBAC)
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Expense History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            All roommates can add and view expenses. Only Room Admins can edit or
            delete expenses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={adminRoomCount > 0 ? "brand" : "neutral"}>
            {adminRoomCount > 0
              ? `Room Admin in ${adminRoomCount} ${adminRoomCount === 1 ? "room" : "rooms"}`
              : "Member (View & Add)"}
          </Badge>
          <Button as={Link} to="/expenses/new">
            Add expense
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Filtered Total
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(totalSpent)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Access Policy (RBAC)
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            Roommates: Create &amp; Retrieve • Room Admin: Create, Retrieve, Update &amp; Delete
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Enforced by backend middleware (`requireRoomMember` &amp; `requireExpenseAdmin`)
          </p>
        </Card>
      </div>

      <div className="mt-6">
        <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>
      </div>

      {editingData && (
        <Card className="mt-6 border-brand-200">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Edit Expense: {editingData.expense.title}
              </h2>
              <p className="text-xs text-slate-500">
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

      <div className="mt-6">
        <ExpenseFilters
          rooms={rooms}
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
        />
      </div>

      <div className="mt-6">
        {loading ? (
          <Card>
            <p className="text-sm text-slate-600">Loading expenses...</p>
          </Card>
        ) : rooms.length === 0 ? (
          <Card>
            <p className="text-sm text-slate-600">
              Join or create a room on your{" "}
              <Link
                to="/dashboard"
                className="font-semibold text-brand-700 hover:underline"
              >
                Dashboard
              </Link>{" "}
              first to start adding and managing household expenses.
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
      </div>

      {selectedDetail && (
        <Card className="mt-6">
          <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Split Breakdown — {selectedDetail.expense.title}
              </h2>
              <p className="text-xs text-slate-500">
                Paid by {selectedDetail.expense.paid_by_name} on{" "}
                {selectedDetail.expense.expense_date} •{" "}
                {formatCurrency(selectedDetail.expense.amount)}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setSelectedDetail(null)}
            >
              Close
            </Button>
          </div>

          {selectedDetail.expense.notes && (
            <p className="mt-3 text-sm text-slate-600">
              Note: {selectedDetail.expense.notes}
            </p>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(selectedDetail.shares || []).map((share) => (
              <div
                key={share.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {share.full_name}
                  </p>
                  <p className="text-xs text-slate-500">{share.email}</p>
                </div>
                <span className="text-sm font-bold text-brand-700">
                  {formatCurrency(share.share_amount)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </Container>
  );
}
