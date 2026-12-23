import { Link, useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import ExpenseForm from "../components/expenses/ExpenseForm";
import { useAuth } from "../context/useAuth";

export default function AddExpense() {
  const { user, rooms } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 border-b border-stone-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
            New Ledger Entry
          </p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
            Add expense
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Log a shared bill, attach the receipt photo/PDF, and split it
            across roommates.
          </p>
        </div>
        <Button as={Link} to="/expenses" variant="outline">
          Back to history
        </Button>
      </div>

      <Card>
        {rooms.length === 0 ? (
          <div className="flex flex-col gap-4 py-4">
            <p className="text-sm text-stone-600">
              You need to create or join a household room before recording an
              expense.
            </p>
            <div>
              <Button as={Link} to="/rooms">
                Go to Rooms &amp; Members
              </Button>
            </div>
          </div>
        ) : (
          <ExpenseForm
            rooms={rooms}
            currentUserId={user?.id}
            onSaved={() => navigate("/expenses")}
            onCancel={() => navigate("/expenses")}
          />
        )}
      </Card>
    </div>
  );
}
