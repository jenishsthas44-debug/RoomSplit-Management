import test from "node:test";
import assert from "node:assert/strict";
import {
  validateCreateRoom,
  validateJoinRoom,
  validateLogin,
  validateRegister,
} from "../utils/validator.js";
import { generateRoomCode } from "../utils/roomCode.js";

test("validateRegister accepts valid payload with full_name", () => {
  assert.equal(
    validateRegister({
      full_name: "Unish Gautam",
      email: "unish@roomsplit.com",
      password: "password123",
      confirm_password: "password123",
    }),
    null,
  );
});

test("validateRegister rejects mismatched confirm_password and short password", () => {
  assert.equal(
    validateRegister({
      full_name: "Unish Gautam",
      email: "unish@roomsplit.com",
      password: "password123",
      confirm_password: "different123",
    }),
    "Passwords do not match",
  );
  assert.equal(
    validateRegister({
      full_name: "Unish Gautam",
      email: "unish@roomsplit.com",
      password: "short",
    }),
    "Password must be at least 8 characters",
  );
});

test("validateLogin enforces email and password", () => {
  assert.equal(
    validateLogin({ email: "unish@roomsplit.com", password: "password123" }),
    null,
  );
  assert.equal(
    validateLogin({ email: "", password: "password123" }),
    "Email and password are required",
  );
});

test("validateCreateRoom and validateJoinRoom enforce Sprint 1 room rules", () => {
  assert.equal(validateCreateRoom({ room_name: "Flat 4B - Baneshwor" }), null);
  assert.equal(validateCreateRoom({ room_name: "" }), "Room name is required");

  assert.equal(validateJoinRoom({ room_code: "rm4b27" }), null);
  assert.equal(
    validateJoinRoom({ room_code: "BAD" }),
    "Room code must be 6 alphanumeric characters",
  );
});

test("generateRoomCode returns 6 uppercase alphanumeric characters", () => {
  const code = generateRoomCode();
  assert.match(code, /^[A-Z0-9]{6}$/);
});
