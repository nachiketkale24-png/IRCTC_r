import mongoose from "mongoose";
import dotenv from "dotenv";

import Train from "../models/trainModel.js";
import Station from "../models/stationModel.js";

dotenv.config();

const stations = [
  { station_code: "NDLS", station_name: "New Delhi", city: "New Delhi", state: "Delhi", zone: "NR", latitude: 28.6139, longitude: 77.2090 },
  { station_code: "BCT", station_name: "Mumbai Central", city: "Mumbai", state: "Maharashtra", zone: "WR", latitude: 18.9717, longitude: 72.8194 },
  { station_code: "AGC", station_name: "Agra Cantt", city: "Agra", state: "Uttar Pradesh", zone: "NCR", latitude: 27.1767, longitude: 78.0081 },
  { station_code: "JP", station_name: "Jaipur Junction", city: "Jaipur", state: "Rajasthan", zone: "NWR", latitude: 26.9124, longitude: 75.7873 },
  { station_code: "MAS", station_name: "Chennai Central", city: "Chennai", state: "Tamil Nadu", zone: "SR", latitude: 13.0827, longitude: 80.2707 },
  { station_code: "SBC", station_name: "KSR Bengaluru", city: "Bengaluru", state: "Karnataka", zone: "SWR", latitude: 12.9716, longitude: 77.5946 },
  { station_code: "RU", station_name: "Renigunta Junction", city: "Tirupati", state: "Andhra Pradesh", zone: "SCR", latitude: 13.65, longitude: 79.4167 },
  { station_code: "BZA", station_name: "Vijayawada Junction", city: "Vijayawada", state: "Andhra Pradesh", zone: "SCR", latitude: 16.5062, longitude: 80.6480 },
  { station_code: "LKO", station_name: "Lucknow NR", city: "Lucknow", state: "Uttar Pradesh", zone: "NR", latitude: 26.8467, longitude: 80.9462 },
  { station_code: "CNB", station_name: "Kanpur Central", city: "Kanpur", state: "Uttar Pradesh", zone: "NCR", latitude: 26.4499, longitude: 80.3319 }
];

const trains = [
  {
    train_number: "12952",
    train_name: "Mumbai Rajdhani",
    source_station: { code: "NDLS", name: "New Delhi" },
    destination_station: { code: "BCT", name: "Mumbai Central" },
    operator: "Indian Railways",
    train_type: "Rajdhani",
    running_days: { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true, saturday: true, sunday: true },
    duration: "15h 35m",
    total_distance: 1384,
    classes: {
      "1AC": { total_seats: 72, available_seats: 72, fare: 5420, tatkal_seats: 8, tatkal_fare_multiplier: 1.3, waitlist_seats: 30, rac_seats: 10 },
      "2AC": { total_seats: 180, available_seats: 180, fare: 3120, tatkal_seats: 18, tatkal_fare_multiplier: 1.3, waitlist_seats: 60, rac_seats: 20 },
      "3AC": { total_seats: 240, available_seats: 240, fare: 2120, tatkal_seats: 24, tatkal_fare_multiplier: 1.3, waitlist_seats: 80, rac_seats: 30 },
      "Sleeper": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 },
      "General": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 }
    },
    route_stations: [
      { station_code: "NDLS", station_name: "New Delhi", departure_time: "16:25", arrival_time: null, halt_duration: 0, distance_from_source: 0, day: 0 },
      { station_code: "AGC", station_name: "Agra Cantt", arrival_time: "19:07", departure_time: "19:12", halt_duration: 5, distance_from_source: 195, day: 0 },
      { station_code: "JP", station_name: "Jaipur Junction", arrival_time: "22:30", departure_time: "22:40", halt_duration: 10, distance_from_source: 303, day: 0 },
      { station_code: "BCT", station_name: "Mumbai Central", arrival_time: "08:00", departure_time: null, halt_duration: 0, distance_from_source: 1384, day: 1 }
    ]
  },
  {
    train_number: "12658",
    train_name: "Bengaluru Chennai Shatabdi",
    source_station: { code: "SBC", name: "KSR Bengaluru" },
    destination_station: { code: "MAS", name: "Chennai Central" },
    operator: "Indian Railways",
    train_type: "Shatabdi",
    running_days: { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true, saturday: true, sunday: false },
    duration: "4h 30m",
    total_distance: 362,
    classes: {
      "1AC": { total_seats: 56, available_seats: 56, fare: 2375, tatkal_seats: 6, tatkal_fare_multiplier: 1.3, waitlist_seats: 20, rac_seats: 8 },
      "2AC": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 },
      "3AC": { total_seats: 360, available_seats: 360, fare: 1420, tatkal_seats: 30, tatkal_fare_multiplier: 1.3, waitlist_seats: 80, rac_seats: 30 },
      "Sleeper": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 },
      "General": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 }
    },
    route_stations: [
      { station_code: "SBC", station_name: "KSR Bengaluru", departure_time: "06:00", arrival_time: null, halt_duration: 0, distance_from_source: 0, day: 0 },
      { station_code: "BZA", station_name: "Vijayawada Junction", arrival_time: null, departure_time: null, halt_duration: 0, distance_from_source: 0, day: 0 },
      { station_code: "MAS", station_name: "Chennai Central", arrival_time: "10:30", departure_time: null, halt_duration: 0, distance_from_source: 362, day: 0 }
    ]
  },
  {
    train_number: "12555",
    train_name: "Gorakhdham Express",
    source_station: { code: "LKO", name: "Lucknow NR" },
    destination_station: { code: "NDLS", name: "New Delhi" },
    operator: "Indian Railways",
    train_type: "Superfast",
    running_days: { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true, saturday: true, sunday: true },
    duration: "8h 30m",
    total_distance: 512,
    classes: {
      "1AC": { total_seats: 18, available_seats: 18, fare: 2710, tatkal_seats: 2, tatkal_fare_multiplier: 1.3, waitlist_seats: 6, rac_seats: 4 },
      "2AC": { total_seats: 90, available_seats: 90, fare: 1590, tatkal_seats: 9, tatkal_fare_multiplier: 1.3, waitlist_seats: 30, rac_seats: 10 },
      "3AC": { total_seats: 260, available_seats: 260, fare: 1120, tatkal_seats: 26, tatkal_fare_multiplier: 1.3, waitlist_seats: 80, rac_seats: 25 },
      "Sleeper": { total_seats: 480, available_seats: 480, fare: 430, tatkal_seats: 48, tatkal_fare_multiplier: 1.3, waitlist_seats: 120, rac_seats: 40 },
      "General": { total_seats: 120, available_seats: 120, fare: 220, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 }
    },
    route_stations: [
      { station_code: "LKO", station_name: "Lucknow NR", departure_time: "16:15", arrival_time: null, halt_duration: 0, distance_from_source: 0, day: 0 },
      { station_code: "CNB", station_name: "Kanpur Central", arrival_time: "17:15", departure_time: "17:20", halt_duration: 5, distance_from_source: 72, day: 0 },
      { station_code: "AGC", station_name: "Agra Cantt", arrival_time: "21:15", departure_time: "21:20", halt_duration: 5, distance_from_source: 330, day: 0 },
      { station_code: "NDLS", station_name: "New Delhi", arrival_time: "00:45", departure_time: null, halt_duration: 0, distance_from_source: 512, day: 1 }
    ]
  }
];

const seed = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined. Please set it in your .env file.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Upsert stations
    for (const station of stations) {
      await Station.updateOne(
        { station_code: station.station_code },
        { $setOnInsert: station },
        { upsert: true }
      );
    }
    console.log(`✅ Seeded ${stations.length} stations`);

    // Upsert trains
    for (const train of trains) {
      await Train.findOneAndUpdate(
        { train_number: train.train_number },
        train,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
    console.log(`✅ Seeded ${trains.length} trains`);

    console.log("✨ Seeding completed successfully");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seed();

