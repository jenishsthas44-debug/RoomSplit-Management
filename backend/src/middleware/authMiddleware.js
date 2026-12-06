import { AppError } from "../utils/AppError.js";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { findById } from "../models/userModel.js";

/**
 * Verifies the JWT from the httpOnly cookie or Authorization Bearer header
 * and attaches the authenticated user record to req.user.
 */
export async function requireAuth(req, res, next) {
  const cookieToken = req.cookies?.[COOKIE_NAME];
  const authHeader = req.headers.authorization;
  const bearerToken =
    typeof authHeader === "string" && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

  const token = cookieToken || bearerToken;
  if (!token) {
    throw new AppError("Authentication required. Please log in.", 401);
  }

  const decoded = verifyToken(token);
  const user = await findById(decoded.id);
  if (!user) {
    throw new AppError("User account no longer exists", 401);
  }

  req.user = user;
  next();
}
