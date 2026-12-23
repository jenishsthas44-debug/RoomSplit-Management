import { Router } from "express";
import {
  createSettlement,
  deleteSettlement,
  getSettlement,
  listSettlements,
  updateSettlement,
} from "../controllers/settlementController.js";
import {
  protect,
  requireRoomMember,
  requireSettlementAccess,
  requireSettlementManager,
} from "../middleware/authMiddleware.js";
import { uploadReceiptAttachment } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", listSettlements);
router.post("/", uploadReceiptAttachment, requireRoomMember, createSettlement);
router.get("/:id", requireSettlementAccess, getSettlement);
router.put("/:id", uploadReceiptAttachment, requireSettlementManager, updateSettlement);
router.delete("/:id", requireSettlementManager, deleteSettlement);

export default router;
