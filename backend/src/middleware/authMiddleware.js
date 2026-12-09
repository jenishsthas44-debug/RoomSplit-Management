import { AppError } from "../utils/AppError.js";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { findById } from "../models/userModel.js";
import { findMembership, findRoomById } from "../models/roomModel.js";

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
 * Ensures the authenticated user belongs to the target room (:id or :roomId).
 */
export async function requireRoomMember(req, res, next) {
  const rawRoomId = req.params.roomId ?? req.params.id;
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

/**
 * Ensures the authenticated user is the Room Admin for the target room.
 */
export async function requireRoomAdmin(req, res, next) {
  await requireRoomMember(req, res, () => {
    if (req.membership?.role !== "admin") {
      return next(new AppError("Only the Room Admin can perform this action", 403));
    }
    return next();
  });
}
