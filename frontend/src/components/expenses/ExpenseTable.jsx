import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { formatCurrency } from "../../utils/formatters";

export default function ExpenseTable({
  expenses,
  currentUserRole,
  onViewDetails,
  onEdit,
  onDelete,
  deletingId,
}) {
  if (expenses.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-medium text-slate-600">
          No expenses recorded yet matching your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Room</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Paid by</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3 text-right">Actions (RBAC)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {expenses.map((expense) => {
            const canManage =
              expense.my_role === "admin" || currentUserRole === "admin";

            return (
              <tr key={expense.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3.5 text-slate-600">
                  {expense.expense_date}
                </td>
                <td className="px-4 py-3.5 font-medium text-slate-900">
                  <div>{expense.title}</div>
                  <div className="text-xs text-slate-500 capitalize">
                    {expense.split_type} split
                  </div>
                </td>
                <td className="px-4 py-3.5 text-slate-600">
                  {expense.room_name}
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant="brand">{expense.category}</Badge>
                </td>
                <td className="px-4 py-3.5 text-slate-700">
                  {expense.paid_by_name}
                </td>
                <td className="px-4 py-3.5 font-semibold text-slate-900">
                  {formatCurrency(expense.amount)}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      className="min-h-9 px-3 text-xs"
                      onClick={() => onViewDetails(expense.id)}
                    >
                      Split
                    </Button>
                    {canManage ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-9 px-3 text-xs"
                          onClick={() => onEdit(expense)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          disabled={deletingId === expense.id}
                          className="min-h-9 px-3 text-xs text-red-600 hover:bg-red-50"
                          onClick={() => onDelete(expense)}
                        >
                          {deletingId === expense.id ? "Deleting..." : "Delete"}
                        </Button>
                      </>
                    ) : (
                      <Badge variant="neutral">Admin only</Badge>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
