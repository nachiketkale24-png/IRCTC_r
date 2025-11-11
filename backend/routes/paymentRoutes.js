import express from "express";
import Payment from "../models/paymentModel.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// ✅ Admin only - View all payments
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const payments = await Payment.find().populate("ticket");
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Admin only - Delete a payment (optional)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Payment.findByIdAndDelete(req.params.id);
    res.json({ message: "Payment record deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
