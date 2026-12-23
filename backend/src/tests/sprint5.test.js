import test from "node:test";
import assert from "node:assert/strict";
import { validateProfilePictureRequirement } from "../controllers/authController.js";
import { canManageSettlement } from "../middleware/authMiddleware.js";
import { computeRoomBalances } from "../utils/splitCalculator.js";
import {
  normalizeAccountRole,
  validateReminder,
  validateSettlement,
} from "../utils/validator.js";

test("Profile picture is mandatory for regular users and optional for admins", () => {
  assert.equal(normalizeAccountRole("user"), "roommate");
  assert.equal(normalizeAccountRole("admin"), "admin");

  assert.equal(
    validateProfilePictureRequirement("roommate", false),
    "Profile picture is mandatory for users",
  );
  assert.equal(validateProfilePictureRequirement("roommate", true), null);
  assert.equal(validateProfilePictureRequirement("admin", false), null);
  assert.equal(validateProfilePictureRequirement("admin", true), null);
});

test("validateSettlement enforces recipient, amount, method, and status", () => {
  assert.equal(
    validateSettlement({
      room_id: 1,
      to_user: 2,
      amount: 1450,
      payment_method: "eSewa",
      status: "Paid",
      settled_on: "2026-12-20",
    }),
    null,
  );

  assert.equal(
    validateSettlement({
      room_id: 1,
      to_user: 2,
      amount: 1450,
      payment_method: "Bitcoin",
      status: "Paid",
    }),
    "Payment method must be one of: eSewa, Khalti, Cash, Bank Transfer",
  );
});

test("validateReminder enforces bill name, positive amount, repeat type, and date", () => {
  assert.equal(
    validateReminder({
      room_id: 1,
      bill_name: "WorldLink Internet",
      amount: 1500,
      repeat_type: "Monthly",
      due_date: "2027-01-05",
    }),
    null,
  );

  assert.equal(
    validateReminder({
      room_id: 1,
      bill_name: "X",
      amount: 1500,
      repeat_type: "Monthly",
      due_date: "2027-01-05",
    }),
    "Bill name must be between 2 and 100 characters",
  );
});

test("canManageSettlement grants access to Room Admin or involved roommates only", () => {
  const settlement = { from_user: 2, to_user: 3 };
  assert.equal(
    canManageSettlement(settlement, { role: "admin" }, { role: "roommate" }, 9),
    true,
  );
  assert.equal(
    canManageSettlement(settlement, { role: "member" }, { role: "roommate" }, 2),
    true,
  );
  assert.equal(
    canManageSettlement(settlement, { role: "member" }, { role: "roommate" }, 3),
    true,
  );
  assert.equal(
    canManageSettlement(settlement, { role: "member" }, { role: "roommate" }, 4),
    false,
  );
});

test("computeRoomBalances nets expenses against paid settlements", () => {
  const result = computeRoomBalances({
    members: [
      { id: 1, full_name: "Unish", email: "u@r.com", role: "admin" },
      { id: 2, full_name: "Bikash", email: "b@r.com", role: "member" },
    ],
    expenses: [{ id: 10, paid_by: 1, amount: 2000 }],
    shares: [
      { user_id: 1, share_amount: 1000 },
      { user_id: 2, share_amount: 1000 },
    ],
    paidSettlements: [{ from_user: 2, to_user: 1, amount: 400 }],
  });

  assert.equal(result.total_spent, 2000);
  assert.deepEqual(result.transfers, [
    {
      from_user: 2,
      from_name: "Bikash",
      to_user: 1,
      to_name: "Unish",
      amount: 600,
    },
  ]);
});
