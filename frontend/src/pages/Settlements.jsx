import { useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Badge from "../components/ui/Badge";
import Alert from "../components/ui/Alert";
import { useAuth } from "../context/useAuth";
import { PAYMENT_METHODS, SAMPLE_SETTLEMENTS } from "../utils/constants";
import { formatCurrency } from "../utils/formatters";

export default function Settlements() {
  const { user } = useAuth();
  const [settlements, setSettlements] = useState(SAMPLE_SETTLEMENTS);
  const [form, setForm] = useState({
    from: "",
    to: user?.full_name || "Unish Gautam",
    amount: "",
    method: PAYMENT_METHODS[0],
  });
  const [statusMessage, setStatusMessage] = useState(null);

  function handleRecordSettlement(e) {
    e.preventDefault();
    const numericAmount = Number(form.amount);
    if (!form.from.trim() || !form.to.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setStatusMessage({
        type: "error",
        text: "Please enter payer, recipient, and a valid positive amount.",
      });
      return;
    }

    const newItem = {
      id: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      from: form.from.trim(),
      to: form.to.trim(),
      amount: numericAmount,
      method: form.method,
      status: "Paid",
    };

    setSettlements((prev) => [newItem, ...prev]);
    setForm((prev) => ({ ...prev, from: "", amount: "" }));
    setStatusMessage({
      type: "success",
      text: `Recorded ${formatCurrency(numericAmount)} payment via ${form.method} (prototype preview).`,
    });
  }

  function toggleStatus(id) {
    setSettlements((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "Paid" ? "Pending" : "Paid" }
          : item,
      ),
    );
  }

  return (
    <Container className="py-10">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
            Settlement &amp; Payment Tracking
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Settlements
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track payments made between roommates across eSewa, Khalti, Cash,
            and bank transfer.
          </p>
        </div>
        <Badge variant="neutral">Static / UI Prototype</Badge>
      </div>

      <div className="mt-6">
        <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>
      </div>

      <Card className="mt-6">
        <h2 className="text-base font-semibold text-slate-900">
          Record a settlement
        </h2>
        <form
          onSubmit={handleRecordSettlement}
          className="mt-4 grid gap-3 sm:grid-cols-5 sm:items-end"
        >
          <Input
            id="fromUser"
            label="From"
            placeholder="Bikash Thapa"
            value={form.from}
            onChange={(e) => setForm((p) => ({ ...p, from: e.target.value }))}
          />
          <Input
            id="toUser"
            label="To"
            placeholder="Unish Gautam"
            value={form.to}
            onChange={(e) => setForm((p) => ({ ...p, to: e.target.value }))}
          />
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
            label="Method"
            value={form.method}
            onChange={(e) => setForm((p) => ({ ...p, method: e.target.value }))}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </Select>
          <Button type="submit">Log payment</Button>
        </form>
      </Card>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">From</th>
              <th className="px-4 py-3">To</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {settlements.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3.5 text-slate-600">{item.date}</td>
                <td className="px-4 py-3.5 font-medium text-slate-900">
                  {item.from}
                </td>
                <td className="px-4 py-3.5 text-slate-700">{item.to}</td>
                <td className="px-4 py-3.5 font-semibold text-slate-900">
                  {formatCurrency(item.amount)}
                </td>
                <td className="px-4 py-3.5 text-slate-600">{item.method}</td>
                <td className="px-4 py-3.5">
                  <Badge variant={item.status === "Paid" ? "success" : "warning"}>
                    {item.status}
                  </Badge>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-9 px-3 text-xs"
                    onClick={() => toggleStatus(item.id)}
                  >
                    Mark {item.status === "Paid" ? "Pending" : "Paid"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Container>
  );
}
