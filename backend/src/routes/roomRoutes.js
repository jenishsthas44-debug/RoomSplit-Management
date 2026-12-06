import { Router } from "express";
import {
  createRoom,
  getMyRooms,
  getRoomDetails,
  joinRoom,
} from "../controllers/roomController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth);

router.post("/", createRoom);
router.post("/join", joinRoom);
router.get("/my", getMyRooms);
router.get("/:id", getRoomDetails);

export default router;
