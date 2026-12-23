import { AppError } from "../utils/AppError.js";
import { validateSettlement } from "../utils/validator.js";
import { getRoomMembers } from "../models/roomModel.js";
import {
  createSettlementRecord,
  deleteSettlementById,
  getSettlementsForUser,
  updateSettlementRecord,
} from "../models/settlementModel.js";
import { toPublicUploadPath } from "../middleware/uploadMiddleware.js";

export async function listSettlements(req, res) {
  let roomId;
  if (req.query.roomId !== undefined && req.query.roomId !== "") {
    roomId = Number(req.query.roomId);
    if (!Number.isInteger(roomId) || roomId <= 0) {
      throw new AppError("Invalid roomId filter", 400);
    }
  }

  const status =
    typeof req.query.status === "string" && req.query.status.trim()
      ? req.query.status.trim()
      : undefined;

  const settlements = await getSettlementsForUser(req.userId, {
    roomId,
    status,
  });

  res.json({ settlements });
}

export async function getSettlement(req, res) {
  res.json({
    settlement: {
      ...req.settlement,
      my_role: req.membership.role,
    },
  });
}

export async function createSettlement(req, res) {
  const error = validateSettlement(req.body, { requireRoomId: true });
  if (error) {
    throw new AppError(error, 400);
  }

  const roomId = req.room.id;
  const fromUser = req.body.from_user ? Number(req.body.from_user) : req.userId;
  const toUser = Number(req.body.to_user ?? req.body.toUser);

  if (fromUser === toUser) {
    throw new AppError("Sender and recipient must be different roommates", 400);
  }

  const members = await getRoomMembers(roomId);
  const memberIds = new Set(members.map((m) => m.id));
  if (!memberIds.has(fromUser) || !memberIds.has(toUser)) {
    throw new AppError("Both sender and recipient must belong to this room", 400);
  }

  if (
    fromUser !== req.userId &&
    req.membership?.role !== "admin" &&
    req.user?.role !== "admin"
  ) {
    throw new AppError("Only a Room Admin can record a settlement for another member", 403);
  }

  const amount = Number(Number(req.body.amount).toFixed(2));
  const paymentMethod = req.body.payment_method ?? req.body.method ?? "eSewa";
  const status = req.body.status ?? "Pending";
  const settledOn =
    req.body.settled_on ||
    req.body.settledOn ||
    new Date().toISOString().slice(0, 10);
  const notes = typeof req.body.notes === "string" ? req.body.notes.trim() : "";
  const proofUrl = req.file
    ? toPublicUploadPath("receipts", req.file.filename)
    : null;

  const settlement = await createSettlementRecord({
    roomId,
    fromUser,
    toUser,
    amount,
    paymentMethod,
    status,
    settledOn,
    notes,
    proofUrl,
  });

  res.status(201).json({
    message: "Settlement recorded successfully",
    settlement: {
      ...settlement,
      my_role: req.membership.role,
    },
  });
}

export async function updateSettlement(req, res) {
  const payload = {
    to_user: req.body.to_user ?? req.body.toUser ?? req.settlement.to_user,
    from_user: req.body.from_user ?? req.settlement.from_user,
    amount: req.body.amount ?? req.settlement.amount,
    payment_method:
      req.body.payment_method ?? req.body.method ?? req.settlement.payment_method,
    status: req.body.status ?? req.settlement.status,
    settled_on: req.body.settled_on ?? req.body.settledOn ?? req.settlement.settled_on,
    notes: req.body.notes ?? req.settlement.notes,
  };

  const error = validateSettlement(payload, { requireRoomId: false });
  if (error) {
    throw new AppError(error, 400);
  }

  const fromUser = Number(payload.from_user);
  const toUser = Number(payload.to_user);
  if (fromUser === toUser) {
    throw new AppError("Sender and recipient must be different roommates", 400);
  }

  const proofUrl = req.file
    ? toPublicUploadPath("receipts", req.file.filename)
    : undefined;

  const updated = await updateSettlementRecord(req.settlement.id, {
    fromUser,
    toUser,
    amount: Number(Number(payload.amount).toFixed(2)),
    paymentMethod: payload.payment_method,
    status: payload.status,
    settledOn: payload.settled_on,
    notes: typeof payload.notes === "string" ? payload.notes.trim() : "",
    proofUrl,
  });

  res.json({
    message: "Settlement updated successfully",
    settlement: {
      ...updated,
      my_role: req.membership.role,
    },
  });
}

export async function deleteSettlement(req, res) {
  await deleteSettlementById(req.settlement.id);
  res.json({ message: "Settlement deleted successfully" });
}
