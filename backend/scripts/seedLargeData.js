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
    "Surat", "Vadodara", "Rajkot", "Nashik", "Aurangabad", "Nagpur", "Solapur", "Kolhapur", "Goa", "Mysore",
    "Mangalore", "Hubli", "Belgaum", "Coimbatore", "Madurai", "Trichy", "Salem", "Tirunelveli", "Guntur", "Kakinada",
    "Rajahmundry", "Nellore", "Tirupati", "Warangal", "Nizamabad", "Secunderabad", "Bhubaneswar", "Cuttack", "Rourkela",
    "Berhampur", "Guwahati", "Dibrugarh", "Silchar", "Agartala", "Imphal", "Shillong", "Aizawl", "Kohima", "Itanagar",
    "Jammu", "Srinagar", "Pathankot", "Ludhiana", "Jalandhar", "Amritsar", "Chandigarh", "Shimla", "Dehradun", "Haridwar",
    "Rishikesh", "Roorkee", "Meerut", "Ghaziabad", "Noida", "Faridabad", "Gurugram", "Panipat", "Sonipat", "Rohtak",
    "Hisar", "Karnal", "Ambala", "Yamunanagar", "Kurukshetra", "Patiala", "Bathinda", "Hoshiarpur", "Moga", "Firozpur",
    "Ajmer", "Bikaner", "Bharatpur", "Alwar", "Sikar", "Pali", "Bhilwara", "Jhunjhunu", "Ganganagar", "Hanumangarh",
    "Raipur", "Bilaspur", "Durg", "Korba", "Rajnandgaon", "Jagdalpur", "Ambikapur", "Dhamtari", "Mahasamund", "Kanker",
    "Gorakhpur", "Mathura", "Agra", "Aligarh", "Moradabad", "Bareilly", "Rampur", "Shahjahanpur", "Pilibhit", "Lakhimpur",
    "Faizabad", "Sultanpur", "Pratapgarh", "Jaunpur", "Azamgarh", "Mau", "Ballia", "Ghazipur", "Deoria", "Kushinagar",
    "Muzaffarpur", "Darbhanga", "Bhagalpur", "Purnia", "Katihar", "Saharsa", "Madhubani", "Samastipur", "Begusarai", "Khagaria",
    "Munger", "Lakhisarai", "Sheikhpura", "Nawada", "Gaya", "Aurangabad", "Araria", "Kishanganj", "Supaul", "Madhepura",
    "Asansol", "Durgapur", "Siliguri", "Malda", "Krishnanagar", "Burdwan", "Haldia", "Kharagpur", "Bankura", "Purulia",
    "Midnapore", "Jalpaiguri", "Cooch Behar", "Alipurduar", "Raiganj", "Balurghat", "Jangipur", "Murshidabad", "Baharampur", "Tamluk",
    "Srinagar", "Jammu", "Udhampur", "Kathua", "Anantnag", "Baramulla", "Pulwama", "Shopian", "Kulgam", "Budgam",
    "Ganderbal", "Bandipora", "Kupwara", "Rajouri", "Poonch", "Doda", "Kishtwar", "Ramban", "Reasi", "Samba",
    "Chandigarh", "Panchkula", "Ambala", "Yamunanagar", "Kurukshetra", "Kaithal", "Karnal", "Panipat", "Sonipat", "Rohtak",
    "Jhajjar", "Rewari", "Mahendragarh", "Bhiwani", "Charkhi Dadri", "Hisar", "Fatehabad", "Jind", "Sirsa", "Palwal",
    "Faridabad", "Gurugram", "Nuh", "Shimla", "Solan", "Sirmaur", "Bilaspur", "Una", "Hamirpur", "Kangra",
    "Chamba", "Mandi", "Kullu", "Kinnaur", "Lahaul", "Spiti", "Dehradun", "Haridwar", "Tehri", "Uttarkashi",
    "Chamoli", "Rudraprayag", "Pauri", "Almora", "Bageshwar", "Pithoragarh", "Champawat", "Nainital", "Udham Singh Nagar", "Haldwani",
    "Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh", "Giridih", "Ramgarh", "Deoghar", "Dumka", "Godda",
    "Sahibganj", "Pakur", "Koderma", "Chatra", "Garhwa", "Palamu", "Latehar", "Lohardaga", "Gumla", "Simdega",
    "Khunti", "Saraikela", "Jamtara", "Raipur", "Durg", "Bilaspur", "Korba", "Rajnandgaon", "Raigarh", "Janjgir",
    "Surguja", "Jashpur", "Kanker", "Bastar", "Dantewada", "Narayanpur", "Bijapur", "Kondagaon", "Sukma", "Balod",
    "Bemetara", "Baloda Bazar", "Gariaband", "Dhamtari", "Mahasamund", "Surajpur", "Balrampur", "Mungeli", "Manendragarh", "Khairagarh",
    "Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna", "Ratlam", "Rewa",
    "Katni", "Singrauli", "Burhanpur", "Khandwa", "Khargone", "Chhindwara", "Guna", "Shivpuri", "Vidisha", "Chhatarpur",
    "Damoh", "Mandsaur", "Khargone", "Barwani", "Rajgarh", "Agar", "Shajapur", "Neemuch", "Morena", "Bhind",
    "Datia", "Sheopur", "Ashoknagar", "Tikamgarh", "Niwari", "Panna", "Anuppur", "Dindori", "Mandla", "Balaghat",
    "Seoni", "Narsinghpur", "Hoshangabad", "Betul", "Harda", "Sehore", "Raisen", "Rajgarh", "Nagda", "Itarsi",
    "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Junagadh", "Gandhinagar", "Anand", "Navsari",
    "Morbi", "Mehsana", "Surendranagar", "Bharuch", "Vapi", "Valsad", "Porbandar", "Godhra", "Bhuj", "Gandhidham",
    "Palanpur", "Deesa", "Patan", "Veraval", "Botad", "Amreli", "Dahod", "Kheda", "Panchmahal", "Sabarkantha",
    "Banaskantha", "Aravalli", "Mahisagar", "Devbhoomi", "Dwarka", "Gir", "Somnath", "Dang", "Narmada", "Tapi",
    "Nashik", "Pune", "Nagpur", "Thane", "Navi Mumbai", "Aurangabad", "Solapur", "Kolhapur", "Sangli", "Jalgaon",
    "Akola", "Latur", "Ahmednagar", "Dhule", "Ichalkaranji", "Chandrapur", "Parbhani", "Jalna", "Bhiwandi", "Amravati",
    "Nanded", "Satara", "Yavatmal", "Ratnagiri", "Wardha", "Beed", "Gondia", "Washim", "Osmanabad", "Hingoli",
    "Sindhudurg", "Gadchiroli", "Bhandara", "Raigad", "Palghar", "Dharashiv", "Panvel", "Vasai", "Kalyan", "Ulhasnagar",
    "Malegaon", "Jalna", "Latur", "Belgaum", "Mangalore", "Mysore", "Hubli", "Gulbarga", "Bellary", "Bijapur",
    "Shimoga", "Tumkur", "Raichur", "Bidar", "Hospet", "Davangere", "Hassan", "Chitradurga", "Udupi", "Mandya",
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
  
  for (let i = 0; i < 500; i++) {
    // Random source and destination
    const sourceIdx = Math.floor(Math.random() * stations.length);
    let destIdx = Math.floor(Math.random() * stations.length);
    
    // Ensure source and destination are different
    while (destIdx === sourceIdx) {
      destIdx = Math.floor(Math.random() * stations.length);
    }
    
    const source = stations[sourceIdx];
    const dest = stations[destIdx];
    
    // Generate train number (12000-22000 range)
    const trainNumber = String(12000 + i);
    
    // Random train type
    const trainType = trainTypes[Math.floor(Math.random() * trainTypes.length)];
    
    // Generate train name
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const baseName = trainNames[Math.floor(Math.random() * trainNames.length)];
    const trainName = `${prefix} ${baseName}`;
    
    // Calculate approximate distance (rough calculation)
    const latDiff = Math.abs(source.latitude - dest.latitude);
    const lonDiff = Math.abs(source.longitude - dest.longitude);
    const distance = Math.floor(Math.sqrt(latDiff * latDiff + lonDiff * lonDiff) * 100);
    
    // Calculate duration based on distance
    const hours = Math.floor(distance / 50) + Math.floor(Math.random() * 5);
    const minutes = Math.floor(Math.random() * 60);
    const duration = `${hours}h ${minutes}m`;
    
    // Random running days
    const runningDays = {
      monday: Math.random() > 0.3,
      tuesday: Math.random() > 0.3,
      wednesday: Math.random() > 0.3,
      thursday: Math.random() > 0.3,
      friday: Math.random() > 0.3,
      saturday: Math.random() > 0.3,
      sunday: Math.random() > 0.3
    };
    
    // Ensure at least one day is true
    if (!Object.values(runningDays).some(day => day)) {
      runningDays.monday = true;
      runningDays.friday = true;
    }
    
    // Generate classes based on train type
    let classes = {};
    
    if (trainType === "Rajdhani" || trainType === "Duronto") {
      classes = {
        "1AC": {
          total_seats: 72,
          available_seats: 72,
          fare: Math.floor(3000 + Math.random() * 5000),
          tatkal_seats: 8,
          tatkal_fare_multiplier: 1.3,
          waitlist_seats: 30,
          rac_seats: 10
        },
        "2AC": {
          total_seats: 180,
          available_seats: 180,
          fare: Math.floor(2000 + Math.random() * 3000),
          tatkal_seats: 18,
          tatkal_fare_multiplier: 1.3,
          waitlist_seats: 60,
          rac_seats: 20
        },
        "3AC": {
          total_seats: 240,
          available_seats: 240,
          fare: Math.floor(1200 + Math.random() * 2000),
          tatkal_seats: 24,
          tatkal_fare_multiplier: 1.3,
          waitlist_seats: 80,
          rac_seats: 30
        },
        "Sleeper": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 },
        "General": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 }
      };
    } else if (trainType === "Shatabdi") {
      classes = {
        "1AC": {
          total_seats: 56,
          available_seats: 56,
          fare: Math.floor(1500 + Math.random() * 2500),
          tatkal_seats: 6,
          tatkal_fare_multiplier: 1.3,
          waitlist_seats: 20,
          rac_seats: 8
        },
        "2AC": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 },
        "3AC": {
          total_seats: 360,
          available_seats: 360,
          fare: Math.floor(800 + Math.random() * 1500),
          tatkal_seats: 30,
          tatkal_fare_multiplier: 1.3,
          waitlist_seats: 80,
          rac_seats: 30
        },
        "Sleeper": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 },
        "General": { total_seats: 0, available_seats: 0, fare: 0, tatkal_seats: 0, tatkal_fare_multiplier: 1.0, waitlist_seats: 0, rac_seats: 0 }
      };
    } else {
      // Express/Mail/Passenger trains
      classes = {
        "1AC": {
          total_seats: Math.random() > 0.5 ? 36 : 0,
          available_seats: Math.random() > 0.5 ? 36 : 0,
          fare: Math.floor(1500 + Math.random() * 2000),
          tatkal_seats: Math.random() > 0.5 ? 4 : 0,
          tatkal_fare_multiplier: 1.3,
          waitlist_seats: 15,
          rac_seats: 6
        },
        "2AC": {
          total_seats: 120,
          available_seats: 120,
          fare: Math.floor(1000 + Math.random() * 1500),
          tatkal_seats: 12,
          tatkal_fare_multiplier: 1.3,
          waitlist_seats: 40,
          rac_seats: 15
        },
        "3AC": {
          total_seats: 300,
          available_seats: 300,
          fare: Math.floor(600 + Math.random() * 1000),
          tatkal_seats: 30,
          tatkal_fare_multiplier: 1.3,
          waitlist_seats: 100,
          rac_seats: 35
        },
        "Sleeper": {
          total_seats: 480,
          available_seats: 480,
          fare: Math.floor(300 + Math.random() * 500),
          tatkal_seats: 48,
          tatkal_fare_multiplier: 1.3,
          waitlist_seats: 150,
          rac_seats: 50
        },
        "General": {
          total_seats: 200,
          available_seats: 200,
          fare: Math.floor(100 + Math.random() * 200),
          tatkal_seats: 0,
          tatkal_fare_multiplier: 1.0,
          waitlist_seats: 0,
          rac_seats: 0
        }
      };
    }
    
    // Generate intermediate stations (2-5 stops between source and destination)
    const numStops = 2 + Math.floor(Math.random() * 4);
    const routeStations = [
      {
        station_code: source.station_code,
        station_name: source.station_name,
        departure_time: `${String(6 + Math.floor(Math.random() * 16)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        arrival_time: null,
        halt_duration: 0,
        distance_from_source: 0,
        day: 0
      }
    ];
    
    // Add intermediate stops
    let cumulativeDistance = 0;
    for (let j = 0; j < numStops; j++) {
      let stopIdx = Math.floor(Math.random() * stations.length);
      while (stopIdx === sourceIdx || stopIdx === destIdx) {
        stopIdx = Math.floor(Math.random() * stations.length);
      }
      
      cumulativeDistance += Math.floor(distance / (numStops + 1));
      const stop = stations[stopIdx];
      const haltMinutes = 5 + Math.floor(Math.random() * 15);
      
      routeStations.push({
        station_code: stop.station_code,
        station_name: stop.station_name,
        arrival_time: `${String(8 + j * 2).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        departure_time: `${String(8 + j * 2).padStart(2, '0')}:${String(Math.floor(Math.random() * 60) + haltMinutes).padStart(2, '0')}`,
        halt_duration: haltMinutes,
        distance_from_source: cumulativeDistance,
        day: 0
      });
    }
    
    // Add destination
    routeStations.push({
      station_code: dest.station_code,
      station_name: dest.station_name,
      arrival_time: `${String(10 + hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
      departure_time: null,
      halt_duration: 0,
      distance_from_source: distance,
      day: hours >= 24 ? 1 : 0
    });
    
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
    console.log("🚂 Generating 500 trains...");
    const trains = generateTrains(stations);
    
    // Insert trains in batches to avoid memory issues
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
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seed();
