import { AppError } from "../utils/AppError.js";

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

/**
 * Computes net balances and simplified debtor -> creditor transfers
 * from room expenses, expense shares, and paid settlements.
 */
export function computeRoomBalances({
  members = [],
  expenses = [],
  shares = [],
  paidSettlements = [],
}) {
  const paidByMap = new Map();
  const owedShareMap = new Map();
  const settledOutMap = new Map();
  const settledInMap = new Map();

  for (const member of members) {
    paidByMap.set(member.id, 0);
    owedShareMap.set(member.id, 0);
    settledOutMap.set(member.id, 0);
    settledInMap.set(member.id, 0);
  }

  let totalSpent = 0;
  for (const expense of expenses) {
    const amt = Number(expense.amount || 0);
    totalSpent += amt;
    paidByMap.set(expense.paid_by, (paidByMap.get(expense.paid_by) || 0) + amt);
  }

  for (const share of shares) {
    const amt = Number(share.share_amount || 0);
    owedShareMap.set(share.user_id, (owedShareMap.get(share.user_id) || 0) + amt);
  }

  for (const settlement of paidSettlements) {
    const amt = Number(settlement.amount || 0);
    settledOutMap.set(
      settlement.from_user,
      (settledOutMap.get(settlement.from_user) || 0) + amt,
    );
    settledInMap.set(
      settlement.to_user,
      (settledInMap.get(settlement.to_user) || 0) + amt,
    );
  }

  const memberBalances = members.map((member) => {
    const paid = Number((paidByMap.get(member.id) || 0).toFixed(2));
    const share = Number((owedShareMap.get(member.id) || 0).toFixed(2));
    const settledPaid = Number((settledOutMap.get(member.id) || 0).toFixed(2));
    const settledReceived = Number((settledInMap.get(member.id) || 0).toFixed(2));
    const net = Number((paid - share + settledPaid - settledReceived).toFixed(2));

    return {
      user_id: member.id,
      full_name: member.full_name,
      email: member.email,
      profile_picture: member.profile_picture ?? null,
      role: member.role,
      total_paid: paid,
      total_share: share,
      net_balance: net,
    };
  });

  const debtors = memberBalances
    .filter((m) => m.net_balance < -0.01)
    .map((m) => ({ ...m, remaining: Math.round(Math.abs(m.net_balance) * 100) }))
    .sort((a, b) => b.remaining - a.remaining);

  const creditors = memberBalances
    .filter((m) => m.net_balance > 0.01)
    .map((m) => ({ ...m, remaining: Math.round(m.net_balance * 100) }))
    .sort((a, b) => b.remaining - a.remaining);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const transferCents = Math.min(debtor.remaining, creditor.remaining);

    if (transferCents > 0) {
      transfers.push({
        from_user: debtor.user_id,
        from_name: debtor.full_name,
        to_user: creditor.user_id,
        to_name: creditor.full_name,
        amount: Number((transferCents / 100).toFixed(2)),
      });
    }

    debtor.remaining -= transferCents;
    creditor.remaining -= transferCents;
    if (debtor.remaining <= 0) i += 1;
    if (creditor.remaining <= 0) j += 1;
  }

  return {
    total_spent: Number(totalSpent.toFixed(2)),
    member_balances: memberBalances,
    transfers,
  };
}
