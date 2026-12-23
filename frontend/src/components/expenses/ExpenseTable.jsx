import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { resolveAssetUrl } from "../../services/api";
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
      <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-stone-600">
          No expenses recorded yet matching your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="border-b border-stone-200 bg-canvas text-xs font-semibold tracking-wide text-stone-500 uppercase">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Room</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Paid by</th>
            <th className="px-4 py-3">Receipt</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {expenses.map((expense) => {
            const canManage =
              expense.my_role === "admin" || currentUserRole === "admin";
            const receiptUrl = resolveAssetUrl(expense.receipt_url);

            return (
              <tr key={expense.id} className="hover:bg-canvas/70">
                <td className="px-4 py-3.5 text-stone-600">
                  {expense.expense_date}
                </td>
                <td className="px-4 py-3.5 font-medium text-stone-900">
                  <div>{expense.title}</div>
                  <div className="text-xs text-stone-500 capitalize">
                    {expense.split_type} split
                  </div>
                </td>
                <td className="px-4 py-3.5 text-stone-600">
                  {expense.room_name}
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant="brand">{expense.category}</Badge>
                </td>
                <td className="px-4 py-3.5 text-stone-700">
                  {expense.paid_by_name}
                </td>
                <td className="px-4 py-3.5">
                  {receiptUrl ? (
                    <a
                      href={receiptUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-brand-700 underline"
                    >
                      View receipt
                    </a>
                  ) : (
                    <span className="text-xs text-stone-400">None</span>
                  )}
                </td>
                <td className="px-4 py-3.5 font-semibold text-stone-900">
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
