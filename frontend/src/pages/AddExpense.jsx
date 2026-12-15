import { Link, useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import ExpenseForm from "../components/expenses/ExpenseForm";
import { useAuth } from "../context/useAuth";

export default function AddExpense() {
  const { user, rooms } = useAuth();
  const navigate = useNavigate();

  return (
    <Container className="py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
              Expenses
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Add expense
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Everyone in the selected room will see this expense straight away.
            </p>
          </div>
          <Button as={Link} to="/expenses" variant="ghost">
            Back to history
          </Button>
        </div>

        <Card>
          {rooms.length === 0 ? (
            <div className="flex flex-col gap-4 py-4">
              <p className="text-sm text-slate-600">
                You need to create or join a household room before recording an
                expense.
              </p>
              <div>
                <Button as={Link} to="/dashboard">
                  Go to Dashboard to create or join a room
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
    </Container>
  );
}
