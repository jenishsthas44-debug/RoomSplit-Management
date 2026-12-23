import { Router } from "express";
import {
  createExpense,
  deleteExpense,
  getExpense,
  listExpenses,
  updateExpense,
} from "../controllers/expenseController.js";
import {
  protect,
  requireExpenseAccess,
  requireExpenseAdmin,
  requireRoomMember,
} from "../middleware/authMiddleware.js";
import { uploadReceiptAttachment } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", listExpenses);
router.post("/", uploadReceiptAttachment, requireRoomMember, createExpense);
router.get("/:id", requireExpenseAccess, getExpense);
router.put("/:id", uploadReceiptAttachment, requireExpenseAdmin, updateExpense);
router.delete("/:id", requireExpenseAdmin, deleteExpense);

export default router;
