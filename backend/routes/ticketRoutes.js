import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import Ticket from "../models/ticketModel.js";
import Train from "../models/trainModel.js";
import Payment from "../models/paymentModel.js";
import generatePNR from "../utils/generatePNR.js";

const router = express.Router();

// 🎫 Book a ticket (Protected)
router.post("/", protect, async (req, res) => {
  try {
    const { train_id, source, destination, tdate, class_type, payment_mode } = req.body;

    const train = await Train.findById(train_id);
    if (!train) return res.status(404).json({ message: "Train not found" });

    const selectedClass = train.classes[class_type];
    if (!selectedClass) return res.status(400).json({ message: "Invalid class type" });

    if (selectedClass.available_seats <= 0)
      return res.status(400).json({ message: "No seats available" });

    const pnr = generatePNR();

    const ticket = await Ticket.create({
      pnr,
      cust_id: req.user._id,
      train_id,
      source,
      destination,
      tdate,
      class_type
    });

    const payment = await Payment.create({
      ticket: ticket._id,
      mode: payment_mode || "UPI",
      amount: selectedClass.fare,
      payment_status: "Success"
    });

    train.classes[class_type].available_seats =
    train.classes[class_type].available_seats - 1;
    train.markModified(`classes.${class_type}.available_seats`);
    await train.save();

    res.status(201).json({
      message: "Ticket booked successfully",
      ticket,
      payment
    });
  } catch (error) {
    res.status(500).json({ message: "Error booking ticket", error });
  }
});

// 🎫 Get my tickets
router.get("/me", protect, async (req, res) => {
  try {
    const tickets = await Ticket.find({ cust_id: req.user._id })
      .populate("train_id", "train_name operator classes");
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: "Error fetching tickets", error });
  }
});

// ❌ Cancel a ticket
router.delete("/:id", protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    if (ticket.cust_id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to cancel" });

    const train = await Train.findById(ticket.train_id);
    if (train) {
      train.classes[ticket.class_type].available_seats += 1;
      await train.save();
    }

    await Payment.findOneAndUpdate({ ticket: ticket._id }, { payment_status: "Refunded" });
    await ticket.deleteOne();

    res.json({ message: "Ticket cancelled and refunded" });
  } catch (error) {
    res.status(500).json({ message: "Error cancelling ticket", error });
  }
});

export default router;
