import test from "node:test";
import assert from "node:assert/strict";
import {
  validateExpense,
  validateLogin,
  validateRegister,
} from "../utils/validator.js";
import {
  computeEqualShares,
  validateCustomShares,
} from "../utils/splitCalculator.js";
import { hasAdminAccess } from "../middleware/authMiddleware.js";

test("validateRegister rejects numeric-only names and weak passwords", () => {
  assert.equal(
    validateRegister({
      full_name: "12345",
      email: "unish@roomsplit.com",
      password: "password123",
      confirm_password: "password123",
    }),
    "Full name cannot contain only numbers",
  );
  assert.equal(
    validateRegister({
      full_name: "Unish Gautam",
      email: "unish@roomsplit.com",
      password: "onlyletters",
      confirm_password: "onlyletters",
    }),
    "Password must include at least one letter and one number",
  );
});

test("validateLogin rejects malformed email address", () => {
  assert.equal(
    validateLogin({ email: "not-an-email", password: "password123" }),
    "Email is not valid",
  );
});

test("validateExpense enforces title, category, amount, split_type, and date", () => {
  assert.equal(
    validateExpense({
      room_id: 1,
      title: "Electricity bill - October",
      category: "Electricity",
      amount: 3200,
      split_type: "equal",
      expense_date: "2026-10-05",
    }),
    null,
  );

  assert.equal(
    validateExpense({
      room_id: 1,
      title: "Bad amount",
      category: "Rent",
      amount: -50,
      split_type: "equal",
      expense_date: "2026-10-05",
    }),
    "Amount must be a positive number up to 10,000,000",
  );

  assert.equal(
    validateExpense({
      room_id: 1,
      title: "Bad date",
      category: "Rent",
      amount: 500,
      split_type: "equal",
      expense_date: "2026-02-30",
    }),
    "Expense date is not a valid calendar date",
  );
});

test("computeEqualShares splits amounts accurately including remainder cents", () => {
  const shares = computeEqualShares(100, [1, 2, 3]);
  assert.deepEqual(shares, [
    { user_id: 1, share_amount: 33.34 },
    { user_id: 2, share_amount: 33.33 },
    { user_id: 3, share_amount: 33.33 },
  ]);
});

test("validateCustomShares validates member ownership and exact total", () => {
  const shares = validateCustomShares(
    1000,
    [
      { user_id: 1, share_amount: 600 },
      { user_id: 2, share_amount: 400 },
    ],
    [1, 2],
  );
  assert.equal(shares.length, 2);

  assert.throws(
    () =>
      validateCustomShares(
        1000,
        [
          { user_id: 1, share_amount: 500 },
          { user_id: 2, share_amount: 400 },
        ],
        [1, 2],
      ),
    /must add up to the total expense amount/,
  );

  assert.throws(
    () =>
      validateCustomShares(1000, [{ user_id: 99, share_amount: 1000 }], [1, 2]),
    /must belong to the room/,
  );
});

test("RBAC hasAdminAccess grants access only to Room Admin or system admin", () => {
  assert.equal(hasAdminAccess({ role: "admin" }, { role: "roommate" }), true);
  assert.equal(hasAdminAccess({ role: "member" }, { role: "admin" }), true);
  assert.equal(hasAdminAccess({ role: "member" }, { role: "roommate" }), false);
  assert.equal(hasAdminAccess(null, { role: "roommate" }), false);
});
