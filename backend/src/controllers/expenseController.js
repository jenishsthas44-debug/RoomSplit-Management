import { AppError } from "../utils/AppError.js";
import { validateExpense } from "../utils/validator.js";
import {
  computeEqualShares,
  validateCustomShares,
} from "../utils/splitCalculator.js";
import { getRoomMembers } from "../models/roomModel.js";
import {
  createExpenseWithShares,
  deleteExpenseById,
  findExpenseShares,
  getExpensesForUser,
  updateExpenseWithShares,
} from "../models/expenseModel.js";
import { toPublicUploadPath } from "../middleware/uploadMiddleware.js";

function parseRawShares(rawShares) {
  if (typeof rawShares === "string") {
    return JSON.parse(rawShares);
  }
  return rawShares;
}

async function resolveSharesForRoom(roomId, amount, splitType, rawShares) {
  const members = await getRoomMembers(roomId);
  const memberIds = members.map((member) => member.id);

  if (splitType === "custom") {
    return validateCustomShares(amount, parseRawShares(rawShares), memberIds);
  }
  return computeEqualShares(amount, memberIds);
}

async function resolvePaidBy(roomId, rawPaidBy, fallbackUserId) {
  const paidBy = rawPaidBy ? Number(rawPaidBy) : fallbackUserId;
  const members = await getRoomMembers(roomId);
  const isMember = members.some((member) => member.id === paidBy);
  if (!isMember) {
    throw new AppError("Payer must be a member of the selected room", 400);
  }
  return paidBy;
}

export async function listExpenses(req, res) {
  const rawRoomId = req.query.roomId;
  let roomId;
  if (rawRoomId !== undefined && rawRoomId !== "") {
    roomId = Number(rawRoomId);
    if (!Number.isInteger(roomId) || roomId <= 0) {
      throw new AppError("Invalid roomId filter", 400);
    }
  }

  const category =
    typeof req.query.category === "string" && req.query.category.trim()
      ? req.query.category.trim()
      : undefined;
  const search =
    typeof req.query.search === "string" && req.query.search.trim()
      ? req.query.search.trim()
      : undefined;

  const expenses = await getExpensesForUser(req.userId, {
    roomId,
    category,
    search,
  });

  res.json({ expenses });
}

export async function getExpense(req, res) {
  const shares = await findExpenseShares(req.expense.id);
  res.json({
    expense: {
      ...req.expense,
      my_role: req.membership.role,
    },
    shares,
  });
}

export async function createExpense(req, res) {
  const error = validateExpense(req.body, { requireRoomId: true });
  if (error) {
    throw new AppError(error, 400);
  }

  const roomId = req.room.id;
  const title = req.body.title.trim();
  const category = req.body.category;
  const amount = Number(Number(req.body.amount).toFixed(2));
  const splitType = (
    req.body.split_type ??
    req.body.splitType ??
    "equal"
  ).toLowerCase();
  const expenseDate =
    req.body.expense_date ||
    req.body.expenseDate ||
    new Date().toISOString().slice(0, 10);
  const notes = typeof req.body.notes === "string" ? req.body.notes.trim() : "";
  const receiptUrl = req.file
    ? toPublicUploadPath("receipts", req.file.filename)
    : null;

  const paidBy = await resolvePaidBy(roomId, req.body.paid_by, req.userId);
  const shares = await resolveSharesForRoom(
    roomId,
    amount,
    splitType,
    req.body.shares,
  );

  const created = await createExpenseWithShares({
    roomId,
    paidBy,
    createdBy: req.userId,
    title,
    category,
    amount,
    splitType,
    expenseDate,
    notes,
    receiptUrl,
    shares,
  });

  res.status(201).json({
    message: "Expense added successfully",
    expense: {
      ...created.expense,
      my_role: req.membership.role,
    },
    shares: created.shares,
  });
}

export async function updateExpense(req, res) {
  const error = validateExpense(req.body, { requireRoomId: false });
  if (error) {
    throw new AppError(error, 400);
  }

  const roomId = req.expense.room_id;
  const title = req.body.title.trim();
  const category = req.body.category;
  const amount = Number(Number(req.body.amount).toFixed(2));
  const splitType = (
    req.body.split_type ??
    req.body.splitType ??
    req.expense.split_type
  ).toLowerCase();
  const expenseDate =
    req.body.expense_date || req.body.expenseDate || req.expense.expense_date;
  const notes = typeof req.body.notes === "string" ? req.body.notes.trim() : "";
  const receiptUrl = req.file
    ? toPublicUploadPath("receipts", req.file.filename)
    : undefined;

  const paidBy = await resolvePaidBy(
    roomId,
    req.body.paid_by ?? req.expense.paid_by,
    req.expense.paid_by,
  );
  const shares = await resolveSharesForRoom(
    roomId,
    amount,
    splitType,
    req.body.shares,
  );

  const updated = await updateExpenseWithShares(req.expense.id, {
    paidBy,
    title,
    category,
    amount,
    splitType,
    expenseDate,
    notes,
    receiptUrl,
    shares,
  });

  res.json({
    message: "Expense updated successfully",
    expense: {
      ...updated.expense,
      my_role: req.membership.role,
    },
    shares: updated.shares,
  });
}

export async function deleteExpense(req, res) {
  await deleteExpenseById(req.expense.id);
  res.json({ message: "Expense deleted successfully" });
}
