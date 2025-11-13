import mongoose from "mongoose";
import dotenv from "dotenv";
import Train from "../models/trainModel.js";
import Station from "../models/stationModel.js";

dotenv.config();

// Major Indian cities and their railway stations
const majorStations = [
  { station_code: "NDLS", station_name: "New Delhi", city: "New Delhi", state: "Delhi", zone: "NR", latitude: 28.6139, longitude: 77.2090 },
  { station_code: "BCT", station_name: "Mumbai Central", city: "Mumbai", state: "Maharashtra", zone: "WR", latitude: 18.9717, longitude: 72.8194 },
  { station_code: "CSMT", station_name: "Chhatrapati Shivaji Terminus", city: "Mumbai", state: "Maharashtra", zone: "CR", latitude: 18.9398, longitude: 72.8355 },
  { station_code: "HWH", station_name: "Howrah Junction", city: "Howrah", state: "West Bengal", zone: "ER", latitude: 22.5836, longitude: 88.3425 },
  { station_code: "MAS", station_name: "Chennai Central", city: "Chennai", state: "Tamil Nadu", zone: "SR", latitude: 13.0827, longitude: 80.2707 },
  { station_code: "SBC", station_name: "KSR Bengaluru", city: "Bengaluru", state: "Karnataka", zone: "SWR", latitude: 12.9716, longitude: 77.5946 },
  { station_code: "LKO", station_name: "Lucknow NR", city: "Lucknow", state: "Uttar Pradesh", zone: "NR", latitude: 26.8467, longitude: 80.9462 },
  { station_code: "PUNE", station_name: "Pune Junction", city: "Pune", state: "Maharashtra", zone: "CR", latitude: 18.5282, longitude: 73.8740 },
  { station_code: "ADI", station_name: "Ahmedabad Junction", city: "Ahmedabad", state: "Gujarat", zone: "WR", latitude: 23.0225, longitude: 72.5714 },
  { station_code: "JP", station_name: "Jaipur Junction", city: "Jaipur", state: "Rajasthan", zone: "NWR", latitude: 26.9124, longitude: 75.7873 },
  { station_code: "HYB", station_name: "Hyderabad Deccan", city: "Hyderabad", state: "Telangana", zone: "SCR", latitude: 17.3850, longitude: 78.4867 },
  { station_code: "BZA", station_name: "Vijayawada Junction", city: "Vijayawada", state: "Andhra Pradesh", zone: "SCR", latitude: 16.5062, longitude: 80.6480 },
  { station_code: "CNB", station_name: "Kanpur Central", city: "Kanpur", state: "Uttar Pradesh", zone: "NCR", latitude: 26.4499, longitude: 80.3319 },
  { station_code: "PNBE", station_name: "Patna Junction", city: "Patna", state: "Bihar", zone: "ECR", latitude: 25.5941, longitude: 85.1376 },
  { station_code: "BPL", station_name: "Bhopal Junction", city: "Bhopal", state: "Madhya Pradesh", zone: "WCR", latitude: 23.2599, longitude: 77.4126 },
  { station_code: "NGP", station_name: "Nagpur Junction", city: "Nagpur", state: "Maharashtra", zone: "CR", latitude: 21.1458, longitude: 79.0882 },
  { station_code: "RNC", station_name: "Ranchi Junction", city: "Ranchi", state: "Jharkhand", zone: "SER", latitude: 23.3441, longitude: 85.3096 },
  { station_code: "TVC", station_name: "Thiruvananthapuram Central", city: "Thiruvananthapuram", state: "Kerala", zone: "SR", latitude: 8.4875, longitude: 76.9525 },
  { station_code: "ERS", station_name: "Ernakulam Junction", city: "Kochi", state: "Kerala", zone: "SR", latitude: 9.9816, longitude: 76.2819 },
  { station_code: "VSKP", station_name: "Visakhapatnam Junction", city: "Visakhapatnam", state: "Andhra Pradesh", zone: "ECoR", latitude: 17.6868, longitude: 83.2185 },
];

// Generate 500 stations
function generateStations() {
  const stations = [...majorStations];
  const stationTypes = ["Junction", "Central", "City", "Cantt", "Town", "Road"];
  const zones = ["NR", "SR", "ER", "WR", "CR", "NWR", "NCR", "ECR", "WCR", "SER", "SCR", "SWR", "ECoR"];
  
  const cities = [
    "Agra", "Amritsar", "Allahabad", "Varanasi", "Gwalior", "Indore", "Jabalpur", "Jodhpur", "Kota", "Udaipur",
    "Surat", "Vadodara", "Rajkot", "Nashik", "Aurangabad", "Solapur", "Kolhapur", "Goa", "Mysore",
    "Mangalore", "Hubli", "Belgaum", "Coimbatore", "Madurai", "Trichy", "Salem", "Tirunelveli", "Guntur", "Kakinada",
    "Rajahmundry", "Nellore", "Tirupati", "Warangal", "Nizamabad", "Secunderabad", "Bhubaneswar", "Cuttack", "Rourkela",
    "Berhampur", "Guwahati", "Dibrugarh", "Silchar", "Agartala", "Imphal", "Shillong", "Aizawl", "Kohima", "Itanagar",
    "Jammu", "Srinagar", "Pathankot", "Ludhiana", "Jalandhar", "Chandigarh", "Shimla", "Dehradun", "Haridwar"
  ];

  let codeCounter = 100;
  
  for (let i = 0; i < 480 && stations.length < 500; i++) {
    const city = cities[i % cities.length];
    const stationType = stationTypes[Math.floor(Math.random() * stationTypes.length)];
    const zone = zones[Math.floor(Math.random() * zones.length)];
    
    // Generate unique code
    let code = city.substring(0, 3).toUpperCase() + codeCounter;
    codeCounter++;
    
    // Random coordinates around India (approximate)
    const lat = 8 + Math.random() * 27; // 8°N to 35°N
    const lon = 68 + Math.random() * 30; // 68°E to 98°E
    
    stations.push({
      station_code: code,
      station_name: `${city} ${stationType}`,
      city,
      state: "Various",
      zone,
      latitude: parseFloat(lat.toFixed(4)),
      longitude: parseFloat(lon.toFixed(4))
    });
  }
  
  return stations;
}

// Generate 500 trains
function generateTrains(stations) {
  const trains = [];
  const trainTypes = ["Rajdhani", "Shatabdi", "Vande Bharat", "Superfast", "Express", "Other"];
  const trainNames = [
    "Rajdhani Express", "Shatabdi Express", "Duronto Express", "Garib Rath", "Humsafar Express",
    "Tejas Express", "Vande Bharat", "Sampark Kranti", "Jan Shatabdi", "Double Decker",
    "Intercity Express", "Passenger Special", "MEMU", "DEMU", "Gatimaan Express"
  ];
  
  const prefixes = ["Golden", "Royal", "Heritage", "Coastal", "Mountain", "Valley", "Metro", "City"];
  
  // Major routes that should definitely have trains
  const majorRoutes = [
    ["CSMT", "NGP"], ["BCT", "NGP"], ["NGP", "CSMT"], ["NGP", "BCT"], 
    ["CSMT", "PNBE"], ["BCT", "PNBE"], ["PNBE", "CSMT"], ["PNBE", "BCT"],
    ["NDLS", "BCT"], ["NDLS", "CSMT"], ["HWH", "NDLS"], ["NDLS", "HWH"],
    ["MAS", "NDLS"], ["SBC", "NDLS"], ["PUNE", "NGP"], ["BCT", "ADI"], 
    ["NDLS", "JP"], ["HYB", "NDLS"], ["BCT", "PUNE"], ["CSMT", "PUNE"], 
    ["MAS", "SBC"], ["HWH", "MAS"], ["NDLS", "LKO"], ["BCT", "BPL"], 
    ["CSMT", "BPL"], ["NGP", "HYB"], ["PUNE", "HYB"], ["BPL", "NGP"],
    ["CSMT", "HWH"], ["BCT", "HWH"], ["CSMT", "MAS"], ["BCT", "SBC"],
    ["NDLS", "PNBE"], ["HWH", "PNBE"], ["CSMT", "HYB"], ["NGP", "NDLS"]
  ];
  
  let trainCount = 0;
  
  // Create trains for major routes first
  for (const [sourceCode, destCode] of majorRoutes) {
    if (trainCount >= 80) break;
    
    const source = stations.find(s => s.station_code === sourceCode);
    const dest = stations.find(s => s.station_code === destCode);
    
    if (!source || !dest) continue;
    
    const trainNumber = String(12000 + trainCount);
    const trainType = trainTypes[Math.floor(Math.random() * trainTypes.length)];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const baseName = trainNames[Math.floor(Math.random() * trainNames.length)];
    const trainName = `${prefix} ${baseName}`;
    
    // Calculate approximate distance
    const latDiff = Math.abs(source.latitude - dest.latitude);
    const lonDiff = Math.abs(source.longitude - dest.longitude);
    const distance = Math.floor(Math.sqrt(latDiff * latDiff + lonDiff * lonDiff) * 100);
    
    // Calculate duration based on distance
    const hours = Math.floor(distance / 50) + Math.floor(Math.random() * 5);
    const minutes = Math.floor(Math.random() * 60);
    const duration = `${hours}h ${minutes}m`;
    
    // Running days
    const runningDays = {
      monday: true,
      tuesday: true,
      wednesday: true,
      thursday: true,
      friday: true,
      saturday: Math.random() > 0.2,
      sunday: Math.random() > 0.2
    };
    
    // Generate classes based on train type
    let classes = {};
    
    if (trainType === "Rajdhani" || trainType === "Duronto") {
      classes = {
        "1AC": { total_seats: 72, available_seats: 72, fare: Math.floor(3000 + Math.random() * 5000), tatkal_seats: 8, tatkal_fare_multiplier: 1.3, waitlist_seats: 30, rac_seats: 10 },
        "2AC": { total_seats: 180, available_seats: 180, fare: Math.floor(2000 + Math.random() * 3000), tatkal_seats: 18, tatkal_fare_multiplier: 1.3, waitlist_seats: 60, rac_seats: 20 },
        "3AC": { total_seats: 240, available_seats: 240, fare: Math.floor(1200 + Math.random() * 2000), tatkal_seats: 24, tatkal_fare_multiplier: 1.3, waitlist_seats: 80, rac_seats: 30 },
        "Sleeper": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 },
        "General": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 }
      };
    } else {
      // Express/Mail/Passenger trains
      classes = {
        "1AC": { total_seats: 36, available_seats: 36, fare: Math.floor(1500 + Math.random() * 2000), tatkal_seats: 4, tatkal_fare_multiplier: 1.3, waitlist_seats: 15, rac_seats: 6 },
        "2AC": { total_seats: 120, available_seats: 120, fare: Math.floor(1000 + Math.random() * 1500), tatkal_seats: 12, tatkal_fare_multiplier: 1.3, waitlist_seats: 40, rac_seats: 15 },
        "3AC": { total_seats: 300, available_seats: 300, fare: Math.floor(600 + Math.random() * 1000), tatkal_seats: 30, tatkal_fare_multiplier: 1.3, waitlist_seats: 100, rac_seats: 35 },
        "Sleeper": { total_seats: 480, available_seats: 480, fare: Math.floor(300 + Math.random() * 500), tatkal_seats: 48, tatkal_fare_multiplier: 1.3, waitlist_seats: 150, rac_seats: 50 },
        "General": { total_seats: 200, available_seats: 200, fare: Math.floor(100 + Math.random() * 200), tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 }
      };
    }
    
    // Generate route stations
    const routeStations = [
      {
        station_code: source.station_code,
        station_name: source.station_name,
        departure_time: `${String(6 + Math.floor(Math.random() * 16)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        arrival_time: null,
        halt_duration: 0,
        distance_from_source: 0,
        day: 0
      },
      {
        station_code: dest.station_code,
        station_name: dest.station_name,
        arrival_time: `${String(10 + hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
        departure_time: null,
        halt_duration: 0,
        distance_from_source: distance,
        day: hours >= 24 ? 1 : 0
      }
    ];
    
    trains.push({
      train_number: trainNumber,
      train_name: trainName,
      source_station: { code: source.station_code, name: source.station_name },
      destination_station: { code: dest.station_code, name: dest.station_name },
      operator: "Indian Railways",
      train_type: trainType,
      running_days: runningDays,
      duration,
      total_distance: distance,
      classes,
      route_stations: routeStations,
      is_active: true
    });
    
    trainCount++;
  }
  
  // Generate random trains for remaining slots
  for (let i = trainCount; i < 500; i++) {
    const sourceIdx = Math.floor(Math.random() * stations.length);
    let destIdx = Math.floor(Math.random() * stations.length);
    
    while (destIdx === sourceIdx) {
      destIdx = Math.floor(Math.random() * stations.length);
    }
    
    const source = stations[sourceIdx];
    const dest = stations[destIdx];
    
    const trainNumber = String(12000 + i);
    const trainType = trainTypes[Math.floor(Math.random() * trainTypes.length)];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const baseName = trainNames[Math.floor(Math.random() * trainNames.length)];
    const trainName = `${prefix} ${baseName}`;
    
    const latDiff = Math.abs(source.latitude - dest.latitude);
    const lonDiff = Math.abs(source.longitude - dest.longitude);
    const distance = Math.floor(Math.sqrt(latDiff * latDiff + lonDiff * lonDiff) * 100);
    
    const hours = Math.floor(distance / 50) + Math.floor(Math.random() * 5);
    const minutes = Math.floor(Math.random() * 60);
    const duration = `${hours}h ${minutes}m`;
    
    const runningDays = {
      monday: Math.random() > 0.3,
      tuesday: Math.random() > 0.3,
      wednesday: Math.random() > 0.3,
      thursday: Math.random() > 0.3,
      friday: Math.random() > 0.3,
      saturday: Math.random() > 0.3,
      sunday: Math.random() > 0.3
    };
    
    if (!Object.values(runningDays).some(day => day)) {
      runningDays.monday = true;
      runningDays.friday = true;
    }
    
    const classes = {
      "1AC": { total_seats: 36, available_seats: 36, fare: Math.floor(1500 + Math.random() * 2000), tatkal_seats: 4, tatkal_fare_multiplier: 1.3, waitlist_seats: 15, rac_seats: 6 },
      "2AC": { total_seats: 120, available_seats: 120, fare: Math.floor(1000 + Math.random() * 1500), tatkal_seats: 12, tatkal_fare_multiplier: 1.3, waitlist_seats: 40, rac_seats: 15 },
      "3AC": { total_seats: 300, available_seats: 300, fare: Math.floor(600 + Math.random() * 1000), tatkal_seats: 30, tatkal_fare_multiplier: 1.3, waitlist_seats: 100, rac_seats: 35 },
      "Sleeper": { total_seats: 480, available_seats: 480, fare: Math.floor(300 + Math.random() * 500), tatkal_seats: 48, tatkal_fare_multiplier: 1.3, waitlist_seats: 150, rac_seats: 50 },
      "General": { total_seats: 200, available_seats: 200, fare: Math.floor(100 + Math.random() * 200), tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 }
    };
    
    const routeStations = [
      {
        station_code: source.station_code,
        station_name: source.station_name,
        departure_time: `${String(6 + Math.floor(Math.random() * 16)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        arrival_time: null,
        halt_duration: 0,
        distance_from_source: 0,
        day: 0
      },
      {
        station_code: dest.station_code,
        station_name: dest.station_name,
        arrival_time: `${String(10 + hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
        departure_time: null,
        halt_duration: 0,
        distance_from_source: distance,
        day: hours >= 24 ? 1 : 0
      }
    ];
    
    trains.push({
      train_number: trainNumber,
      train_name: trainName,
      source_station: { code: source.station_code, name: source.station_name },
      destination_station: { code: dest.station_code, name: dest.station_name },
      operator: "Indian Railways",
      train_type: trainType,
      running_days: runningDays,
      duration,
      total_distance: distance,
      classes,
      route_stations: routeStations,
      is_active: true
    });
  }
  
  return trains;
}

const seed = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined. Please set it in your .env file.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await Station.deleteMany({});
    await Train.deleteMany({});

    // Generate stations
    console.log("🚉 Generating 500 stations...");
    const stations = generateStations();
    
    // Insert stations
    console.log("📥 Inserting stations into database...");
    await Station.insertMany(stations);
    console.log(`✅ Inserted ${stations.length} stations`);

    // Generate trains
    console.log("🚂 Generating 500 trains with major routes...");
    const trains = generateTrains(stations);
    
    // Insert trains in batches
    console.log("📥 Inserting trains into database...");
    const batchSize = 100;
    for (let i = 0; i < trains.length; i += batchSize) {
      const batch = trains.slice(i, i + batchSize);
      await Train.insertMany(batch);
      console.log(`   Inserted ${Math.min(i + batchSize, trains.length)}/${trains.length} trains`);
    }
    console.log(`✅ Inserted ${trains.length} trains`);

    console.log("✨ Seeding completed successfully!");
    console.log(`📊 Summary: ${stations.length} stations, ${trains.length} trains`);
    console.log("🎯 Major routes like Mumbai-Nagpur are guaranteed to have trains!");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seed();
