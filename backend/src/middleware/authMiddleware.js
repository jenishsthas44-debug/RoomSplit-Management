import { AppError } from "../utils/AppError.js";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { findById } from "../models/userModel.js";
import { findMembership, findRoomById } from "../models/roomModel.js";
import { findExpenseById } from "../models/expenseModel.js";
import { findSettlementById } from "../models/settlementModel.js";
import { findReminderById } from "../models/reminderModel.js";

/**
 * Verifies the JWT from the httpOnly cookie or Authorization Bearer header,
 * attaches req.userId and req.user, and rejects unauthenticated requests.
 */
export async function protect(req, res, next) {
  const cookieToken = req.cookies?.[COOKIE_NAME];
  const authHeader = req.headers.authorization;
  const bearerToken =
    typeof authHeader === "string" && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

  const token = cookieToken || bearerToken;
  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await findById(decoded.id);
  if (!user) {
    throw new AppError("User account no longer exists", 401);
  }

  req.userId = user.id;
  req.user = user;
  next();
}

export const requireAuth = protect;

/**
 * Ensures the authenticated user belongs to the target room
 * (from :roomId, :id, or req.body.room_id).
 */
export async function requireRoomMember(req, res, next) {
  const rawRoomId =
    req.params.roomId ??
    req.params.id ??
    req.body?.room_id ??
    req.body?.roomId;
  const roomId = Number(rawRoomId);
  if (!Number.isInteger(roomId) || roomId <= 0) {
    throw new AppError("Invalid room id", 400);
  }

  const room = await findRoomById(roomId);
  if (!room) {
    throw new AppError("Room not found", 404);
  }

  const membership = await findMembership(roomId, req.userId);
  if (!membership) {
    throw new AppError("You do not have access to this room", 403);
  }

  req.room = room;
  req.membership = membership;
  next();
}

export function hasAdminAccess(membership, user) {
  return membership?.role === "admin" || user?.role === "admin";
}

/**
 * Ensures the authenticated user is the Room Admin for the target room.
 */
export async function requireRoomAdmin(req, res, next) {
  await requireRoomMember(req, res, () => {
    if (!hasAdminAccess(req.membership, req.user)) {
      return next(
        new AppError("Only the Room Admin can perform this action", 403),
      );
    }
    return next();
  });
}

/**
 * Ensures the authenticated user belongs to the room that owns :id expense.
 */
export async function requireExpenseAccess(req, res, next) {
  const expenseId = Number(req.params.id);
  if (!Number.isInteger(expenseId) || expenseId <= 0) {
    throw new AppError("Invalid expense id", 400);
  }

  const expense = await findExpenseById(expenseId);
  if (!expense) {
    throw new AppError("Expense not found", 404);
  }

  const membership = await findMembership(expense.room_id, req.userId);
  if (!membership) {
    throw new AppError("You do not have access to this expense", 403);
  }

  req.expense = expense;
  req.membership = membership;
  next();
}

/**
 * RBAC check for expense mutations (Update / Delete):
 * Only the Room Admin (or global admin) can edit or delete expenses.
 */
export async function requireExpenseAdmin(req, res, next) {
  await requireExpenseAccess(req, res, () => {
    if (!hasAdminAccess(req.membership, req.user)) {
      return next(
        new AppError(
          "Forbidden: Only the Room Admin can edit or delete expenses",
          403,
        ),
      );
    }
    return next();
  });
}

/**
 * Ensures the authenticated user belongs to the room that owns :id settlement.
 */
export async function requireSettlementAccess(req, res, next) {
  const settlementId = Number(req.params.id);
  if (!Number.isInteger(settlementId) || settlementId <= 0) {
    throw new AppError("Invalid settlement id", 400);
  }

  const settlement = await findSettlementById(settlementId);
  if (!settlement) {
    throw new AppError("Settlement not found", 404);
  }

  const membership = await findMembership(settlement.room_id, req.userId);
  if (!membership) {
    throw new AppError("You do not have access to this settlement", 403);
  }

  req.settlement = settlement;
  req.membership = membership;
  next();
}

export function canManageSettlement(settlement, membership, user, userId) {
  if (hasAdminAccess(membership, user)) return true;
  return settlement?.from_user === userId || settlement?.to_user === userId;
}

/**
 * RBAC check for settlement update/delete:
 * Allowed for the Room Admin or the involved roommate (sender/recipient).
 */
export async function requireSettlementManager(req, res, next) {
  await requireSettlementAccess(req, res, () => {
    if (!canManageSettlement(req.settlement, req.membership, req.user, req.userId)) {
      return next(
        new AppError(
          "Forbidden: Only the Room Admin or involved roommates can modify this settlement",
          403,
        ),
      );
    }
    return next();
  });
}

/**
 * Ensures the authenticated user belongs to the room that owns :id reminder.
 */
export async function requireReminderAccess(req, res, next) {
  const reminderId = Number(req.params.id);
  if (!Number.isInteger(reminderId) || reminderId <= 0) {
    throw new AppError("Invalid reminder id", 400);
  }

  const reminder = await findReminderById(reminderId);
  if (!reminder) {
    throw new AppError("Bill reminder not found", 404);
  }

  const membership = await findMembership(reminder.room_id, req.userId);
  if (!membership) {
    throw new AppError("You do not have access to this reminder", 403);
  }

  req.reminder = reminder;
  req.membership = membership;
  next();
}

/**
 * RBAC check for reminder mutations (Update / Delete):
 * Only the Room Admin can update or delete bill reminders.
 */
export async function requireReminderAdmin(req, res, next) {
  await requireReminderAccess(req, res, () => {
    if (!hasAdminAccess(req.membership, req.user)) {
      return next(
        new AppError(
          "Forbidden: Only the Room Admin can modify or delete bill reminders",
          403,
        ),
      );
    }
    return next();
  });
}
