import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true },
  mode: { type: String, required: true },    // e.g., "UPI", "Card"
  amount: { type: Number, required: true },
  payment_status: { type: String, default: "Pending" }, // Pending / Success / Refunded
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Payment", paymentSchema);
