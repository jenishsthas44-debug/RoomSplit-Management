import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { createUser, findByEmail } from "../models/userModel.js";
import { getUserRooms } from "../models/roomModel.js";

export function formatPublicUser(user) {
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role: user.role ?? "roommate",
    created_at: user.created_at,
  };
}

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const rawName = req.body.full_name ?? req.body.fullName ?? req.body.name;
  const fullName = rawName.trim();
  const email = req.body.email.trim().toLowerCase();

  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(fullName, email, passwordHash);

  res.status(201).json({
    message: "Registered successfully",
    user: formatPublicUser(user),
  });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);

  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user.id);
  res.cookie(COOKIE_NAME, token, cookieOptions);

  res.json({
    message: "Logged in successfully",
    token,
    user: formatPublicUser(user),
  });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}

export async function getMe(req, res) {
  const rooms = await getUserRooms(req.user.id);
  res.json({
    user: formatPublicUser(req.user),
    rooms,
  });
}
