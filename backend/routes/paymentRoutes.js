import express from "express";
import Payment from "../models/paymentModel.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = express.Router();

// User: Get my payments
router.get("/me", protect, asyncHandler(async (req, res) => {
  const payments = await Payment.find({ cust_id: req.user._id })
    .populate("ticket", "pnr train_number train_name journey_date")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: payments
  });
}));

// Admin: View all payments
router.get("/", protect, adminOnly, asyncHandler(async (req, res) => {
  const { status, limit = 50, page = 1 } = req.query;
  
  const query = {};
  if (status) {
    query.payment_status = status;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const payments = await Payment.find(query)
    .populate("ticket")
    .populate("cust_id", "fname lname email")
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(skip);

  const total = await Payment.countDocuments(query);

  res.json({
    success: true,
    data: payments,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
}));

// Get payment by ID
router.get("/:id", protect, asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id)
    .populate("ticket")
    .populate("cust_id", "fname lname email");

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: "Payment not found"
    });
  }

  // Check if user owns the payment or is admin
  if (payment.cust_id._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Not authorized to view this payment"
    });
  }

  res.json({
    success: true,
    data: payment
  });
}));

// Admin: Delete a payment (optional)
router.delete("/:id", protect, adminOnly, asyncHandler(async (req, res) => {
  const payment = await Payment.findByIdAndDelete(req.params.id);

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: "Payment not found"
    });
  }

  res.json({
    success: true,
    message: "Payment record deleted"
  });
}));

export default router;
