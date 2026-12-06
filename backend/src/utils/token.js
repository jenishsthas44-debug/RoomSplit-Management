import jwt from "jsonwebtoken";

export const COOKIE_NAME = "token";

const baseOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};

export const cookieOptions = {
  ...baseOptions,
  maxAge: 24 * 60 * 60 * 1000,
};

export const clearCookieOptions = baseOptions;

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return process.env.JWT_SECRET;
}

export function signToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
