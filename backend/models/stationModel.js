import mongoose from "mongoose";

const stationSchema = new mongoose.Schema({
  station_code: { type: String, required: true, unique: true, uppercase: true },
  station_name: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zone: { type: String }, // Railway zone (e.g., "WR", "CR", "NR")
  latitude: { type: Number },
  longitude: { type: Number }
}, { timestamps: true });

// Index for faster searches
stationSchema.index({ station_code: 1 });
stationSchema.index({ station_name: "text", city: "text" });

export default mongoose.model("Station", stationSchema);

