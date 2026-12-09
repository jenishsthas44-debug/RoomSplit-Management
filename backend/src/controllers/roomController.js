import { AppError } from "../utils/AppError.js";
import { generateRoomCode } from "../utils/roomCode.js";
import { validateCreateRoom, validateJoinRoom } from "../utils/validator.js";
import {
  addRoomMember,
  createRoomWithAdmin,
  findMembership,
  findRoomByCode,
  findRoomById,
  getRoomMembers,
  getUserRooms,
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
