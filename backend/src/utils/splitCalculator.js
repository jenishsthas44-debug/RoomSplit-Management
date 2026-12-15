import { AppError } from "./AppError.js";

/**
 * Splits a monetary amount equally across members in cents so shares sum
 * exactly to the rounded total amount.
 */
export function computeEqualShares(totalAmount, memberIds) {
  if (!Array.isArray(memberIds) || memberIds.length === 0) {
    throw new AppError("Room must have at least one member to split expenses", 400);
  }

  const totalCents = Math.round(Number(totalAmount) * 100);
  if (!Number.isFinite(totalCents) || totalCents <= 0) {
    throw new AppError("Expense amount must be greater than zero", 400);
  }

  const baseCents = Math.floor(totalCents / memberIds.length);
  const remainder = totalCents % memberIds.length;

  return memberIds.map((userId, index) => ({
    user_id: userId,
    share_amount: Number(
      ((baseCents + (index < remainder ? 1 : 0)) / 100).toFixed(2),
    ),
  }));
}

/**
 * Validates and normalizes custom split shares against room membership and total amount.
 */
export function validateCustomShares(totalAmount, rawShares, validMemberIds) {
  if (!Array.isArray(rawShares) || rawShares.length === 0) {
    throw new AppError("Custom split requires share amounts for members", 400);
  }

  const validSet = new Set(validMemberIds);
  const seen = new Set();
  let sumCents = 0;

  const normalized = rawShares.map((item) => {
    const userId = Number(item?.user_id ?? item?.userId);
    const shareAmount = Number(item?.share_amount ?? item?.shareAmount);

    if (!Number.isInteger(userId) || !validSet.has(userId)) {
      throw new AppError("All custom share users must belong to the room", 400);
    }
    if (seen.has(userId)) {
      throw new AppError("Duplicate user in custom split shares", 400);
    }
    if (!Number.isFinite(shareAmount) || shareAmount < 0) {
      throw new AppError("Each custom share must be zero or greater", 400);
    }

    seen.add(userId);
    const cents = Math.round(shareAmount * 100);
    sumCents += cents;

    return {
      user_id: userId,
      share_amount: Number((cents / 100).toFixed(2)),
    };
  });

  const expectedCents = Math.round(Number(totalAmount) * 100);
  if (Math.abs(sumCents - expectedCents) > 1) {
    throw new AppError(
      "Custom split shares must add up to the total expense amount",
      400,
    );
  }

  return normalized;
}
