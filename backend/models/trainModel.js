import mongoose from "mongoose";

const classSchema = new mongoose.Schema({
  total_seats: { type: Number, required: true },
  available_seats: { type: Number, required: true },
  fare: { type: Number, required: true },
  tatkal_seats: { type: Number, default: 0 },
  tatkal_fare_multiplier: { type: Number, default: 1.3 }, // 30% higher by default
  waitlist_seats: { type: Number, default: 0 },
  rac_seats: { type: Number, default: 0 } // Reservation Against Cancellation
}, { _id: false });

const routeStationSchema = new mongoose.Schema({
  station_code: { type: String, required: true },
  station_name: { type: String, required: true },
  arrival_time: { type: String }, // Format: "HH:MM"
  departure_time: { type: String }, // Format: "HH:MM"
  halt_duration: { type: Number, default: 0 }, // in minutes
  distance_from_source: { type: Number, default: 0 }, // in km
  day: { type: Number, default: 0 } // Day number (0 = same day, 1 = next day, etc.)
}, { _id: false });

const trainSchema = new mongoose.Schema({
  train_number: { type: String, required: true, unique: true },
  train_name: { type: String, required: true },
  source_station: { 
    code: { type: String, required: true },
    name: { type: String, required: true }
  },
  destination_station: {
    code: { type: String, required: true },
    name: { type: String, required: true }
  },
  route_stations: [routeStationSchema], // All stations in the route
  classes: {
    "1AC": { type: classSchema },
    "2AC": { type: classSchema },
    "3AC": { type: classSchema },
    "Sleeper": { type: classSchema },
    "General": { type: classSchema }
  },
  operator: { type: String, required: true },
  train_type: { type: String, enum: ["Express", "Superfast", "Rajdhani", "Shatabdi", "Vande Bharat", "Other"], default: "Express" },
  running_days: {
    monday: { type: Boolean, default: true },
    tuesday: { type: Boolean, default: true },
    wednesday: { type: Boolean, default: true },
    thursday: { type: Boolean, default: true },
    friday: { type: Boolean, default: true },
    saturday: { type: Boolean, default: true },
    sunday: { type: Boolean, default: true }
  },
  is_active: { type: Boolean, default: true },
  total_distance: { type: Number }, // in km
  duration: { type: String } // Total journey duration
}, { timestamps: true });

// Indexes for faster searches
trainSchema.index({ train_number: 1 });
trainSchema.index({ "source_station.code": 1, "destination_station.code": 1 });
trainSchema.index({ train_name: "text" });

export default mongoose.model("Train", trainSchema);
