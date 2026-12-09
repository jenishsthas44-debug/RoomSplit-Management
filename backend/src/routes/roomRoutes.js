import { Router } from "express";
import {
  createRoom,
  getMyRooms,
  getRoomDetails,
  joinRoom,
} from "../controllers/roomController.js";
import { protect, requireRoomMember } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.post("/", createRoom);
router.post("/join", joinRoom);
router.get("/my", getMyRooms);
router.get("/:id", requireRoomMember, getRoomDetails);

export default router;
