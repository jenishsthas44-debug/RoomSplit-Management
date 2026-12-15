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

const router = Router();

router.use(protect);

router.get("/", listExpenses);
router.post("/", requireRoomMember, createExpense);
router.get("/:id", requireExpenseAccess, getExpense);
router.put("/:id", requireExpenseAdmin, updateExpense);
router.delete("/:id", requireExpenseAdmin, deleteExpense);

export default router;
