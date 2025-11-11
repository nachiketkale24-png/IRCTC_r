import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema({
  pnr: { type: String, required: true, unique: true },
  cust_id: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  train_id: { type: mongoose.Schema.Types.ObjectId, ref: "Train", required: true },
  source: { type: String, required: true },
  destination: { type: String, required: true },
  tdate: { type: Date, required: true },
  class_type: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model("Ticket", ticketSchema);
