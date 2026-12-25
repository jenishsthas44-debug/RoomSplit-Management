import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  normalizeAccountRole,
  validateLogin,
  validateProfileUpdate,
  validateRegister,
} from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  updateUserProfile,
} from "../models/userModel.js";
import { getUserRooms } from "../models/roomModel.js";
import { toPublicUploadPath } from "../middleware/uploadMiddleware.js";

export function formatPublicUser(user) {
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role: user.role ?? "roommate",
    profile_picture: user.profile_picture ?? null,
    created_at: user.created_at,
  };
}

export function validateProfilePictureRequirement(role, hasFileOrPicture) {
  if (role !== "admin" && !hasFileOrPicture) {
    return "Profile picture is mandatory for users";
  }
  return null;
}

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const role = normalizeAccountRole(req.body?.role);
  const uploadedPicture = req.file
    ? toPublicUploadPath("profiles", req.file.filename)
    : null;

  const pictureError = validateProfilePictureRequirement(role, Boolean(uploadedPicture));
  if (pictureError) {
    throw new AppError(pictureError, 400);
  }

  const rawName = req.body.full_name ?? req.body.fullName ?? req.body.name;
  const fullName = rawName.trim();
  const email = req.body.email.trim().toLowerCase();

  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(
    fullName,
    email,
    passwordHash,
    role,
    uploadedPicture,
  );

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

export async function updateProfile(req, res) {
  const error = validateProfileUpdate(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const rawName = req.body?.full_name ?? req.body?.fullName ?? req.user.full_name;
  const fullName = rawName.trim();

  const removePicture =
    req.body?.remove_picture === "true" || req.body?.remove_picture === true;

  let nextPicture = req.user.profile_picture ?? null;
  if (req.file) {
    nextPicture = toPublicUploadPath("profiles", req.file.filename);
  } else if (removePicture) {
    nextPicture = null;
  }

  const pictureError = validateProfilePictureRequirement(
    req.user.role,
    Boolean(nextPicture),
  );
  if (pictureError) {
    throw new AppError(pictureError, 400);
  }

  const updated = await updateUserProfile(req.user.id, {
    fullName,
    profilePicture: nextPicture,
  });

  res.json({
    message: "Profile updated successfully",
    user: formatPublicUser(updated),
  });
}
