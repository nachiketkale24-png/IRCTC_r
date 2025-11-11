import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import Train from "../models/trainModel.js";
import Ticket from "../models/ticketModel.js";
import Payment from "../models/paymentModel.js";
import Customer from "../models/customerModel.js";

const router = express.Router();

// 🧮 Admin overview dashboard
router.get("/overview", protect, adminOnly, async (req, res) => {
  try {
    const trainCount = await Train.countDocuments();
    const ticketCount = await Ticket.countDocuments();
    const userCount = await Customer.countDocuments();
    const totalRevenue = await Payment.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    res.json({
      totalTrains: trainCount,
      totalTickets: ticketCount,
      totalUsers: userCount,
      totalRevenue: totalRevenue[0]?.total || 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
