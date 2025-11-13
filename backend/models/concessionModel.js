import mongoose from "mongoose";

const concessionSchema = new mongoose.Schema({
  concession_type: { 
    type: String, 
    required: true, 
    unique: true,
    enum: ["Senior Citizen", "PWD", "Student", "Child", "Armed Forces", "Freedom Fighter"]
  },
  description: { type: String },
  discount_percentage: { type: Number, required: true, min: 0, max: 100 },
  applicable_classes: [{ type: String }], // e.g., ["1AC", "2AC", "3AC", "Sleeper"]
  min_age: { type: Number }, // For age-based concessions
  max_age: { type: Number },
  requires_document: { type: Boolean, default: false },
  is_active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Concession", concessionSchema);

