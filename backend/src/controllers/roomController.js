import { AppError } from "../utils/AppError.js";
import { generateRoomCode } from "../utils/roomCode.js";
import { computeRoomBalances } from "../utils/splitCalculator.js";
import { validateCreateRoom, validateJoinRoom } from "../utils/validator.js";
import {
  addRoomMember,
  createRoomWithAdmin,
  deleteRoomById,
  findMembership,
  findRoomByCode,
  findRoomById,
  getRoomFinancialRows,
  getRoomMembers,
  getUserRooms,
  removeRoomMember,
  updateRoomMemberRole,
  updateRoomName,
} from "../models/roomModel.js";

export async function createRoom(req, res) {
  const error = validateCreateRoom(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const rawRoomName = req.body.room_name ?? req.body.roomName;
  const roomName = rawRoomName.trim();

  let roomCode = generateRoomCode();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const existing = await findRoomByCode(roomCode);
    if (!existing) break;
    roomCode = generateRoomCode();
  }

  const room = await createRoomWithAdmin(roomName, roomCode, req.user.id);
  res.status(201).json({
    message: "Room created successfully",
    room,
  });
}

export async function joinRoom(req, res) {
  const error = validateJoinRoom(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const rawCode = req.body.room_code ?? req.body.roomCode;
  const roomCode = rawCode.trim().toUpperCase();

  const room = await findRoomByCode(roomCode);
  if (!room) {
    throw new AppError("Room not found with that code", 404);
  }

  const existingMember = await findMembership(room.id, req.user.id);
  if (existingMember) {
    throw new AppError("You are already a member of this room", 409);
  }

  const membership = await addRoomMember(room.id, req.user.id, "member");
  res.json({
    message: "Joined room successfully",
    room: {
      ...room,
      role: membership.role,
      joined_on: membership.joined_on,
    },
  });
}

export async function getMyRooms(req, res) {
  const rooms = await getUserRooms(req.user.id);
  res.json({ rooms });
}

export async function getRoomDetails(req, res) {
  const roomId = Number(req.params.id);
  if (!Number.isInteger(roomId) || roomId <= 0) {
    throw new AppError("Invalid room id", 400);
  }

  const room = req.room ?? (await findRoomById(roomId));
  if (!room) {
    throw new AppError("Room not found", 404);
  }

  const membership =
    req.membership ?? (await findMembership(roomId, req.user.id));
  if (!membership) {
    throw new AppError("You do not have access to this room", 403);
  }

  const members = await getRoomMembers(roomId);
  res.json({
    room: {
      ...room,
      my_role: membership.role,
    },
    members,
  });
}

export async function updateRoom(req, res) {
  const error = validateCreateRoom(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const rawRoomName = req.body.room_name ?? req.body.roomName;
  const updated = await updateRoomName(req.room.id, rawRoomName.trim());

  res.json({
    message: "Room updated successfully",
    room: {
      ...updated,
      my_role: req.membership.role,
    },
  });
}

export async function deleteRoom(req, res) {
  await deleteRoomById(req.room.id);
  res.json({ message: "Room deleted successfully" });
}

export async function updateMemberRole(req, res) {
  const targetUserId = Number(req.params.memberId);
  if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
    throw new AppError("Invalid member id", 400);
  }

  const role = typeof req.body?.role === "string" ? req.body.role.trim().toLowerCase() : "";
  if (role !== "admin" && role !== "member") {
    throw new AppError("Member role must be admin or member", 400);
  }

  const existing = await findMembership(req.room.id, targetUserId);
  if (!existing) {
    throw new AppError("Member not found in this room", 404);
  }

  if (targetUserId === req.room.created_by && role !== "admin") {
    throw new AppError("Room creator must remain a Room Admin", 400);
  }

  const updated = await updateRoomMemberRole(req.room.id, targetUserId, role);
  res.json({
    message: "Member role updated successfully",
    membership: updated,
  });
}

export async function removeMember(req, res) {
  const targetUserId = Number(req.params.memberId);
  if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
    throw new AppError("Invalid member id", 400);
  }

  const isSelf = targetUserId === req.userId;
  const isAdmin = req.membership?.role === "admin" || req.user?.role === "admin";
  if (!isSelf && !isAdmin) {
    throw new AppError("Only the Room Admin can remove another member", 403);
  }

  if (targetUserId === req.room.created_by) {
    throw new AppError("Room creator cannot be removed; delete the room instead", 400);
  }

  const existing = await findMembership(req.room.id, targetUserId);
  if (!existing) {
    throw new AppError("Member not found in this room", 404);
  }

  await removeRoomMember(req.room.id, targetUserId);
  res.json({
    message: isSelf ? "Left room successfully" : "Member removed from room",
  });
}

export async function getRoomBalances(req, res) {
  const financialRows = await getRoomFinancialRows(req.room.id);
  const summary = computeRoomBalances(financialRows);

  res.json({
    room: {
      ...req.room,
      my_role: req.membership.role,
    },
    ...summary,
  });
}
