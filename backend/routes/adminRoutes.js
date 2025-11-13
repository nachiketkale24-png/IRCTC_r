import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import Train from "../models/trainModel.js";
import Ticket from "../models/ticketModel.js";
import Payment from "../models/paymentModel.js";
import Customer from "../models/customerModel.js";
import Station from "../models/stationModel.js";
import Alert from "../models/alertModel.js";

const router = express.Router();

// Admin overview dashboard
router.get("/overview", protect, adminOnly, asyncHandler(async (req, res) => {
  const trainCount = await Train.countDocuments();
  const activeTrainCount = await Train.countDocuments({ is_active: true });
  const ticketCount = await Ticket.countDocuments();
  const confirmedTicketCount = await Ticket.countDocuments({ booking_status: "Confirmed" });
  const userCount = await Customer.countDocuments();
  const stationCount = await Station.countDocuments();

  // Revenue calculations
  const totalRevenue = await Payment.aggregate([
    { $match: { payment_status: "Success" } },
    { $group: { _id: null, total: { $sum: "$amount" } } }
  ]);

  const todayRevenue = await Payment.aggregate([
    {
      $match: {
        payment_status: "Success",
        createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
      }
    },
    { $group: { _id: null, total: { $sum: "$amount" } } }
  ]);

  const refundAmount = await Payment.aggregate([
    { $match: { payment_status: "Refunded" } },
    { $group: { _id: null, total: { $sum: "$refund_amount" } } }
  ]);

  // Recent bookings
  const recentBookings = await Ticket.find()
    .populate("cust_id", "fname lname email")
    .populate("train_id", "train_number train_name")
    .sort({ createdAt: -1 })
    .limit(10);

  // Booking status breakdown
  const bookingStatusBreakdown = await Ticket.aggregate([
    {
      $group: {
        _id: "$booking_status",
        count: { $sum: 1 }
      }
    }
  ]);

  // Class-wise booking statistics
  const classWiseStats = await Ticket.aggregate([
    {
      $group: {
        _id: "$class_type",
        count: { $sum: 1 },
        totalRevenue: { $sum: "$total_fare" }
      }
    }
  ]);

  // Monthly revenue trend (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyRevenue = await Payment.aggregate([
    {
      $match: {
        payment_status: "Success",
        createdAt: { $gte: sixMonthsAgo }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" }
        },
        revenue: { $sum: "$amount" },
        count: { $sum: 1 }
      }
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } }
  ]);

  res.json({
    success: true,
    data: {
      overview: {
        totalTrains: trainCount,
        activeTrains: activeTrainCount,
        totalTickets: ticketCount,
        confirmedTickets: confirmedTicketCount,
        totalUsers: userCount,
        totalStations: stationCount
      },
      revenue: {
        total: totalRevenue[0]?.total || 0,
        today: todayRevenue[0]?.total || 0,
        refunded: refundAmount[0]?.total || 0,
        net: (totalRevenue[0]?.total || 0) - (refundAmount[0]?.total || 0)
      },
      statistics: {
        bookingStatusBreakdown,
        classWiseStats,
        monthlyRevenue
      },
      recentBookings
    }
  });
}));

// Get detailed analytics
router.get("/analytics", protect, adminOnly, asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const matchStage = {};
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  // Ticket analytics
  const ticketAnalytics = await Ticket.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        confirmed: { $sum: { $cond: [{ $eq: ["$booking_status", "Confirmed"] }, 1, 0] } },
        waitlist: { $sum: { $cond: [{ $eq: ["$booking_status", "Waitlist"] }, 1, 0] } },
        rac: { $sum: { $cond: [{ $eq: ["$booking_status", "RAC"] }, 1, 0] } },
        cancelled: { $sum: { $cond: [{ $eq: ["$cancellation_status.is_cancelled", true] }, 1, 0] } },
        totalRevenue: { $sum: "$total_fare" }
      }
    }
  ]);

  // Top trains by bookings
  const topTrains = await Ticket.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: "$train_id",
        bookings: { $sum: 1 },
        revenue: { $sum: "$total_fare" }
      }
    },
    { $sort: { bookings: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: "trains",
        localField: "_id",
        foreignField: "_id",
        as: "train"
      }
    }
  ]);

  // Popular routes
  const popularRoutes = await Ticket.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          source: "$source.code",
          destination: "$destination.code"
        },
        bookings: { $sum: 1 }
      }
    },
    { $sort: { bookings: -1 } },
    { $limit: 10 }
  ]);

  res.json({
    success: true,
    data: {
      ticketAnalytics: ticketAnalytics[0] || {},
      topTrains,
      popularRoutes
    }
  });
}));

export default router;
