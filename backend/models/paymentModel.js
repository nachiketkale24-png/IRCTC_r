import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true },
  cust_id: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  mode: { 
    type: String, 
    required: true,
    enum: ["UPI", "Card", "Net Banking", "Wallet", "Cash"]
  },
  amount: { type: Number, required: true },
  refund_amount: { type: Number, default: 0 },
  payment_status: { 
    type: String, 
    enum: ["Pending", "Success", "Failed", "Refunded", "Partially Refunded"],
    default: "Pending"
  },
  transaction_id: { type: String }, // External payment gateway transaction ID
  payment_gateway: { type: String }, // e.g., "Razorpay", "Stripe"
  refund_transaction_id: { type: String },
  refunded_at: { type: Date }
}, { timestamps: true });

// Indexes
paymentSchema.index({ ticket: 1 });
paymentSchema.index({ cust_id: 1 });
paymentSchema.index({ payment_status: 1 });
paymentSchema.index({ createdAt: -1 });

export default mongoose.model("Payment", paymentSchema);
