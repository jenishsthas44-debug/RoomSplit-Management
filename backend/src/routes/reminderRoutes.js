import { Router } from "express";
import {
  createReminder,
  deleteReminder,
  getReminder,
  listReminders,
  updateReminder,
} from "../controllers/reminderController.js";
import {
  protect,
  requireReminderAccess,
  requireReminderAdmin,
  requireRoomAdmin,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", listReminders);
router.post("/", requireRoomAdmin, createReminder);
router.get("/:id", requireReminderAccess, getReminder);
router.put("/:id", requireReminderAdmin, updateReminder);
router.delete("/:id", requireReminderAdmin, deleteReminder);

export default router;
