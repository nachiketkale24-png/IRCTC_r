import mongoose from "mongoose";

const alertSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  alert_type: { 
    type: String, 
    enum: ["Info", "Warning", "Important", "Maintenance", "Promotion"],
    default: "Info"
  },
  priority: { type: Number, default: 0 }, // Higher number = higher priority
  is_active: { type: Boolean, default: true },
  target_audience: {
    type: String,
    enum: ["All", "Logged In Users", "Admin Only"],
    default: "All"
  },
  start_date: { type: Date, default: Date.now },
  end_date: { type: Date },
  link: { type: String }, // Optional link for more info
  image_url: { type: String } // Optional image for the alert
}, { timestamps: true });

// Index for active alerts
alertSchema.index({ is_active: 1, priority: -1, start_date: 1 });

export default mongoose.model("Alert", alertSchema);

