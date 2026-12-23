const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROOM_CODE_REGEX = /^[A-Z0-9]{6}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const EXPENSE_CATEGORIES = [
  "Rent",
  "Electricity",
  "Groceries",
  "Internet",
  "Water",
  "Other",
];

export const SPLIT_TYPES = ["equal", "custom"];
export const PAYMENT_METHODS = ["eSewa", "Khalti", "Cash", "Bank Transfer"];
export const SETTLEMENT_STATUSES = ["Pending", "Paid"];
export const REMINDER_REPEATS = ["Weekly", "Every 2 weeks", "Monthly", "Quarterly"];

export function normalizeAccountRole(rawRole) {
  if (typeof rawRole !== "string") return "roommate";
  const normalized = rawRole.trim().toLowerCase();
  if (normalized === "admin") return "admin";
  return "roommate";
}

export function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== "string" || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === dateStr
  );
}

export function validateRegister(body) {
  const payload = body ?? {};
  const fullName = payload.full_name ?? payload.fullName ?? payload.name;
  const { email, password } = payload;
  const confirmPassword = payload.confirm_password ?? payload.confirmPassword;

  if (
    typeof fullName !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Full name, email and password are required";
  }

  const trimmedName = fullName.trim();
  if (trimmedName.length < 2 || trimmedName.length > 100) {
    return "Full name must be between 2 and 100 characters";
  }
  if (/^\d+$/.test(trimmedName)) {
    return "Full name cannot contain only numbers";
  }

  const trimmedEmail = email.trim();
  if (trimmedEmail.length > 255 || !EMAIL_REGEX.test(trimmedEmail)) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include at least one letter and one number";
  }
  if (confirmPassword !== undefined && confirmPassword !== password) {
    return "Passwords do not match";
  }
  if (payload.role !== undefined && typeof payload.role === "string") {
    const allowed = new Set(["roommate", "user", "admin"]);
    if (!allowed.has(payload.role.trim().toLowerCase())) {
      return "Role must be user/roommate or admin";
    }
  }
  return null;
}

export function validateProfileUpdate(body) {
  const payload = body ?? {};
  const fullName = payload.full_name ?? payload.fullName;
  if (fullName !== undefined) {
    if (typeof fullName !== "string") {
      return "Full name must be text";
    }
    const trimmedName = fullName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return "Full name must be between 2 and 100 characters";
    }
    if (/^\d+$/.test(trimmedName)) {
      return "Full name cannot contain only numbers";
    }
  }
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  const trimmedEmail = email.trim();
  if (trimmedEmail.length > 255 || !EMAIL_REGEX.test(trimmedEmail)) {
    return "Email is not valid";
  }
  return null;
}

export function validateCreateRoom(body) {
  const payload = body ?? {};
  const roomName = payload.room_name ?? payload.roomName;

  if (typeof roomName !== "string" || !roomName.trim()) {
    return "Room name is required";
  }
  const trimmed = roomName.trim();
  if (trimmed.length < 2 || trimmed.length > 100) {
    return "Room name must be between 2 and 100 characters";
  }
  return null;
}

export function validateJoinRoom(body) {
  const payload = body ?? {};
  const roomCode = payload.room_code ?? payload.roomCode;

  if (typeof roomCode !== "string" || !roomCode.trim()) {
    return "Room code is required";
  }
  const normalized = roomCode.trim().toUpperCase();
  if (!ROOM_CODE_REGEX.test(normalized)) {
    return "Room code must be 6 alphanumeric characters";
  }
  return null;
}

export function validateExpense(body, { requireRoomId = true } = {}) {
  const payload = body ?? {};

  if (requireRoomId) {
    const roomId = Number(payload.room_id ?? payload.roomId);
    if (!Number.isInteger(roomId) || roomId <= 0) {
      return "Valid room_id is required";
    }
  }

  const title = payload.title;
  if (typeof title !== "string" || title.trim().length < 2 || title.trim().length > 100) {
    return "Expense title must be between 2 and 100 characters";
  }

  const category = payload.category;
  if (typeof category !== "string" || !EXPENSE_CATEGORIES.includes(category)) {
    return `Category must be one of: ${EXPENSE_CATEGORIES.join(", ")}`;
  }

  const amount = Number(payload.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000000) {
    return "Amount must be a positive number up to 10,000,000";
  }

  const splitType = (payload.split_type ?? payload.splitType ?? "equal").toLowerCase();
  if (!SPLIT_TYPES.includes(splitType)) {
    return "Split type must be equal or custom";
  }

  const expenseDate = payload.expense_date ?? payload.expenseDate;
  if (expenseDate !== undefined && expenseDate !== "") {
    if (!isValidCalendarDate(expenseDate)) {
      return expenseDate && DATE_REGEX.test(expenseDate)
        ? "Expense date is not a valid calendar date"
        : "Expense date must be in YYYY-MM-DD format";
    }
  }

  if (payload.paid_by !== undefined && payload.paid_by !== null && payload.paid_by !== "") {
    const paidBy = Number(payload.paid_by);
    if (!Number.isInteger(paidBy) || paidBy <= 0) {
      return "paid_by must be a valid user id";
    }
  }

  if (splitType === "custom" && payload.shares !== undefined) {
    let parsedShares = payload.shares;
    if (typeof parsedShares === "string") {
      try {
        parsedShares = JSON.parse(parsedShares);
      } catch {
        return "Custom split shares must be valid JSON";
      }
    }
    if (!Array.isArray(parsedShares) || parsedShares.length === 0) {
      return "Custom split requires at least one share entry";
    }
  }

  return null;
}

export function validateSettlement(body, { requireRoomId = true } = {}) {
  const payload = body ?? {};

  if (requireRoomId) {
    const roomId = Number(payload.room_id ?? payload.roomId);
    if (!Number.isInteger(roomId) || roomId <= 0) {
      return "Valid room_id is required";
    }
  }

  const toUser = Number(payload.to_user ?? payload.toUser);
  if (!Number.isInteger(toUser) || toUser <= 0) {
    return "Valid recipient (to_user) is required";
  }

  if (payload.from_user !== undefined && payload.from_user !== null && payload.from_user !== "") {
    const fromUser = Number(payload.from_user);
    if (!Number.isInteger(fromUser) || fromUser <= 0) {
      return "Valid sender (from_user) is required";
    }
  }

  const amount = Number(payload.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000000) {
    return "Settlement amount must be a positive number up to 10,000,000";
  }

  const method = payload.payment_method ?? payload.method ?? "eSewa";
  if (typeof method !== "string" || !PAYMENT_METHODS.includes(method)) {
    return `Payment method must be one of: ${PAYMENT_METHODS.join(", ")}`;
  }

  const status = payload.status ?? "Pending";
  if (typeof status !== "string" || !SETTLEMENT_STATUSES.includes(status)) {
    return "Settlement status must be Pending or Paid";
  }

  const settledOn = payload.settled_on ?? payload.settledOn;
  if (settledOn !== undefined && settledOn !== "") {
    if (!isValidCalendarDate(settledOn)) {
      return "Settlement date must be a valid YYYY-MM-DD date";
    }
  }

  return null;
}

export function validateReminder(body, { requireRoomId = true } = {}) {
  const payload = body ?? {};

  if (requireRoomId) {
    const roomId = Number(payload.room_id ?? payload.roomId);
    if (!Number.isInteger(roomId) || roomId <= 0) {
      return "Valid room_id is required";
    }
  }

  const billName = payload.bill_name ?? payload.billName;
  if (typeof billName !== "string" || billName.trim().length < 2 || billName.trim().length > 100) {
    return "Bill name must be between 2 and 100 characters";
  }

  const amount = Number(payload.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000000) {
    return "Reminder amount must be a positive number up to 10,000,000";
  }

  const repeatType = payload.repeat_type ?? payload.repeatType ?? "Monthly";
  if (typeof repeatType !== "string" || !REMINDER_REPEATS.includes(repeatType)) {
    return `Repeat type must be one of: ${REMINDER_REPEATS.join(", ")}`;
  }

  const dueDate = payload.due_date ?? payload.dueDate;
  if (!isValidCalendarDate(dueDate)) {
    return "Due date must be a valid YYYY-MM-DD date";
  }

  return null;
}
