import test from "node:test";
import assert from "node:assert/strict";
import { formatPublicUser } from "../controllers/authController.js";
import { signToken, verifyToken } from "../utils/token.js";

test("formatPublicUser includes role and created_at while omitting password_hash", () => {
  const createdAt = "2026-12-14T12:15:00.000Z";
  const result = formatPublicUser({
    id: 7,
    full_name: "Unish Gautam",
    email: "unish@roomsplit.com",
    password_hash: "$2b$10$secret",
    role: "roommate",
    created_at: createdAt,
  });

  assert.deepEqual(result, {
    id: 7,
    full_name: "Unish Gautam",
    email: "unish@roomsplit.com",
    role: "roommate",
    profile_picture: null,
    created_at: createdAt,
  });
  assert.equal("password_hash" in result, false);
});

test("formatPublicUser defaults role to roommate when missing", () => {
  const result = formatPublicUser({
    id: 1,
    full_name: "Jenish Shrestha",
    email: "jenish@roomsplit.com",
    created_at: "2026-12-14T12:00:00.000Z",
  });

  assert.equal(result.role, "roommate");
});

test("signToken and verifyToken round-trip user id", () => {
  process.env.JWT_SECRET = "sprint3-test-secret";
  const token = signToken(42);
  const decoded = verifyToken(token);
  assert.equal(decoded.id, 42);
});
