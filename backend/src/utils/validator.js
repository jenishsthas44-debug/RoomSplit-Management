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
  if (expenseDate !== undefined) {
    if (typeof expenseDate !== "string" || !DATE_REGEX.test(expenseDate)) {
      return "Expense date must be in YYYY-MM-DD format";
    }
    const parsedDate = new Date(`${expenseDate}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== expenseDate) {
      return "Expense date is not a valid calendar date";
    }
  }

  if (payload.paid_by !== undefined && payload.paid_by !== null) {
    const paidBy = Number(payload.paid_by);
    if (!Number.isInteger(paidBy) || paidBy <= 0) {
      return "paid_by must be a valid user id";
    }
  }

  if (splitType === "custom" && payload.shares !== undefined) {
    if (!Array.isArray(payload.shares) || payload.shares.length === 0) {
      return "Custom split requires at least one share entry";
    }
  }

  return null;
}
