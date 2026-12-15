export const EXPENSE_CATEGORIES = [
  "Rent",
  "Electricity",
  "Groceries",
  "Internet",
  "Water",
  "Other",
];

export const PAYMENT_METHODS = ["eSewa", "Khalti", "Cash", "Bank Transfer"];

export const SAMPLE_SETTLEMENTS = [
  {
    id: 1,
    date: "2026-10-06",
    from: "Bikash Thapa",
    to: "Unish Gautam",
    amount: 1450,
    method: "Khalti",
    status: "Pending",
  },
  {
    id: 2,
    date: "2026-10-04",
    from: "Sita Gurung",
    to: "Unish Gautam",
    amount: 1200,
    method: "Cash",
    status: "Paid",
  },
  {
    id: 3,
    date: "2026-10-02",
    from: "Mina Shrestha",
    to: "Unish Gautam",
    amount: 2000,
    method: "eSewa",
    status: "Paid",
  },
  {
    id: 4,
    date: "2026-09-30",
    from: "Sita Gurung",
    to: "Bikash Thapa",
    amount: 600,
    method: "Cash",
    status: "Paid",
  },
];

export const SAMPLE_REMINDERS = [
  {
    id: 1,
    bill: "Monthly rent",
    amount: 24000,
    repeats: "Monthly",
    dueDate: "2026-11-01",
    daysLeft: 25,
  },
  {
    id: 2,
    bill: "Electricity",
    amount: 3200,
    repeats: "Monthly",
    dueDate: "2026-11-05",
    daysLeft: 29,
  },
  {
    id: 3,
    bill: "Internet (WorldLink)",
    amount: 1500,
    repeats: "Monthly",
    dueDate: "2026-10-10",
    daysLeft: 3,
  },
  {
    id: 4,
    bill: "Water tanker",
    amount: 900,
    repeats: "Every 2 weeks",
    dueDate: "2026-10-08",
    daysLeft: 1,
  },
];

export const SAMPLE_MONTHLY_SPENDING = [
  { month: "Jun", total: 31200 },
  { month: "Jul", total: 33800 },
  { month: "Aug", total: 30500 },
  { month: "Sep", total: 35200 },
  { month: "Oct", total: 33500 },
];

export const SAMPLE_CATEGORY_SPENDING = [
  { category: "Rent", total: 24000, color: "bg-brand-700" },
  { category: "Electricity", total: 3200, color: "bg-amber-500" },
  { category: "Groceries", total: 2350, color: "bg-brand-500" },
  { category: "Other", total: 1550, color: "bg-slate-400" },
  { category: "Internet", total: 1500, color: "bg-emerald-500" },
  { category: "Water", total: 900, color: "bg-sky-500" },
];
