import express from "express";
import {
  bookTicket,
  getMyTickets,
  getTicketById,
  cancelTicket
} from "../controllers/ticketController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateBooking } from "../middleware/validationMiddleware.js";

const router = express.Router();

// Protected routes
router.post("/", protect, validateBooking, bookTicket);
router.get("/me", protect, getMyTickets);
router.get("/:id", protect, getTicketById);
router.delete("/:id", protect, cancelTicket);

export default router;
