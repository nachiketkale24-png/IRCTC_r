import mongoose from "mongoose";

const passengerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
  berth_preference: { type: String, enum: ["Lower", "Middle", "Upper", "Side Lower", "Side Upper", "No Preference"], default: "No Preference" },
  seat_number: { type: String }, // e.g., "A1", "B3", "WL1", "RAC1"
  berth_type: { type: String, enum: ["Confirmed", "RAC", "Waitlist", "Cancelled"], default: "Confirmed" },
  concession_type: { type: String, enum: ["None", "Senior Citizen", "PWD", "Student", "Child"], default: "None" },
  concession_percentage: { type: Number, default: 0 }
}, { _id: false });

const ticketSchema = new mongoose.Schema({
  pnr: { type: String, required: true, unique: true },
  cust_id: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  train_id: { type: mongoose.Schema.Types.ObjectId, ref: "Train", required: true },
  train_number: { type: String, required: true },
  train_name: { type: String, required: true },
  source: { 
    code: { type: String, required: true },
    name: { type: String, required: true }
  },
  destination: {
    code: { type: String, required: true },
    name: { type: String, required: true }
  },
  journey_date: { type: Date, required: true },
  class_type: { type: String, required: true },
  passengers: [passengerSchema],
  total_fare: { type: Number, required: true },
  booking_status: { 
    type: String, 
    enum: ["Confirmed", "RAC", "Waitlist", "Cancelled", "Partially Cancelled"],
    default: "Confirmed"
  },
  quota: { 
    type: String, 
    enum: ["General", "Tatkal", "Ladies", "Premium Tatkal"],
    default: "General"
  },
  chart_status: {
    type: String,
    enum: ["Not Prepared", "Prepared", "Final"],
    default: "Not Prepared"
  },
  flexible_date: { type: Boolean, default: false }, // If user selected flexible date option
  booking_type: { type: String, enum: ["Normal", "Tatkal"], default: "Normal" },
  cancellation_status: {
    is_cancelled: { type: Boolean, default: false },
    cancelled_at: { type: Date },
    cancellation_charge: { type: Number, default: 0 },
    refund_amount: { type: Number, default: 0 }
  }
}, { timestamps: true });

// Indexes for faster queries
ticketSchema.index({ pnr: 1 });
ticketSchema.index({ cust_id: 1 });
ticketSchema.index({ train_id: 1, journey_date: 1 });
ticketSchema.index({ booking_status: 1 });

export default mongoose.model("Ticket", ticketSchema);
