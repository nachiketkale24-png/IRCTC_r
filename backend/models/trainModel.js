import mongoose from "mongoose";

const classSchema = new mongoose.Schema({
  total_seats: { type: Number, required: true },
  available_seats: { type: Number, required: true },
  fare: { type: Number, required: true }
});

const trainSchema = new mongoose.Schema({
  train_name: { type: String, required: true },
  classes: {
    "1AC": { type: classSchema, required: true },
    "2AC": { type: classSchema, required: true },
    "3AC": { type: classSchema, required: true },
    "Sleeper": { type: classSchema, required: true }
  },
  operator: { type: String, required: true }
});

export default mongoose.model("Train", trainSchema);
