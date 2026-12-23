import { Router } from "express";
import {
  createRoom,
  deleteRoom,
  getMyRooms,
  getRoomBalances,
  getRoomDetails,
  joinRoom,
  removeMember,
  updateMemberRole,
  updateRoom,
} from "../controllers/roomController.js";
import {
  protect,
  requireRoomAdmin,
  requireRoomMember,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.post("/", createRoom);
router.post("/join", joinRoom);
router.get("/my", getMyRooms);
router.get("/:id", requireRoomMember, getRoomDetails);
router.get("/:id/balances", requireRoomMember, getRoomBalances);
router.put("/:id", requireRoomAdmin, updateRoom);
router.delete("/:id", requireRoomAdmin, deleteRoom);
router.patch("/:id/members/:memberId", requireRoomAdmin, updateMemberRole);
router.delete("/:id/members/:memberId", requireRoomMember, removeMember);

export default router;
