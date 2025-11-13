const sampleTrains = [
  {
    train_number: "12952",
    train_name: "Mumbai Rajdhani Express",
    operator: "Western Railways",
    train_type: "Rajdhani",
    source_station: { code: "NDLS", name: "New Delhi" },
    destination_station: { code: "BCT", name: "Mumbai Central" },
    running_days: {
      monday: true,
      tuesday: true,
      wednesday: true,
      thursday: true,
      friday: true,
      saturday: true,
      sunday: true
    },
    total_distance: 1384,
    duration: "15h 35m",
    classes: {
      "1AC": { total_seats: 30, available_seats: 30, tatkal_seats: 6, fare: 5850, waitlist_seats: 20, rac_seats: 10, tatkal_fare_multiplier: 1.4 },
      "2AC": { total_seats: 120, available_seats: 120, tatkal_seats: 24, fare: 3250, waitlist_seats: 80, rac_seats: 30, tatkal_fare_multiplier: 1.35 },
      "3AC": { total_seats: 300, available_seats: 300, tatkal_seats: 60, fare: 2320, waitlist_seats: 180, rac_seats: 70, tatkal_fare_multiplier: 1.35 }
    },
    route_stations: [
      { station_code: "NDLS", station_name: "New Delhi", departure_time: "16:55", day: 0, distance_from_source: 0 },
      { station_code: "AGC", station_name: "Agra Cantt", arrival_time: "18:55", departure_time: "19:00", halt_duration: 5, day: 0, distance_from_source: 195 },
      { station_code: "BRC", station_name: "Vadodara Jn", arrival_time: "05:40", departure_time: "05:48", halt_duration: 8, day: 1, distance_from_source: 987 },
      { station_code: "BCT", station_name: "Mumbai Central", arrival_time: "08:35", day: 1, distance_from_source: 1384 }
    ]
  },
  {
    train_number: "12658",
    train_name: "Bengaluru Chennai Shatabdi",
    operator: "South Western Railways",
    train_type: "Shatabdi",
    source_station: { code: "SBC", name: "KSR Bengaluru" },
    destination_station: { code: "MAS", name: "Chennai Central" },
    running_days: {
      monday: true,
      tuesday: true,
      wednesday: true,
      thursday: true,
      friday: true,
      saturday: true,
      sunday: false
    },
    total_distance: 359,
    duration: "4h 55m",
    classes: {
      "1AC": { total_seats: 40, available_seats: 40, tatkal_seats: 8, fare: 2200, waitlist_seats: 20, rac_seats: 10, tatkal_fare_multiplier: 1.3 },
      "2AC": { total_seats: 120, available_seats: 120, tatkal_seats: 24, fare: 1350, waitlist_seats: 60, rac_seats: 20, tatkal_fare_multiplier: 1.3 },
      "ChairCar": { total_seats: 350, available_seats: 350, tatkal_seats: 70, fare: 950, waitlist_seats: 120, rac_seats: 60, tatkal_fare_multiplier: 1.3 }
    },
    route_stations: [
      { station_code: "SBC", station_name: "KSR Bengaluru", departure_time: "06:00", day: 0, distance_from_source: 0 },
      { station_code: "KJM", station_name: "Krishnarajapuram", arrival_time: "06:13", departure_time: "06:15", halt_duration: 2, day: 0, distance_from_source: 13 },
      { station_code: "JTJ", station_name: "Jolarpettai", arrival_time: "07:53", departure_time: "07:55", halt_duration: 2, day: 0, distance_from_source: 142 },
      { station_code: "RU", station_name: "Renigunta Jn", arrival_time: "09:45", departure_time: "09:50", halt_duration: 5, day: 0, distance_from_source: 330 },
      { station_code: "MAS", station_name: "Chennai Central", arrival_time: "10:55", day: 0, distance_from_source: 359 }
    ]
  },
  {
    train_number: "12245",
    train_name: "Howrah Duronto Express",
    operator: "Eastern Railways",
    train_type: "Duronto",
    source_station: { code: "LKO", name: "Lucknow" },
    destination_station: { code: "HWH", name: "Howrah Junction" },
    running_days: {
      monday: true,
      tuesday: false,
      wednesday: true,
      thursday: false,
      friday: true,
      saturday: false,
      sunday: true
    },
    total_distance: 908,
    duration: "15h 30m",
    classes: {
      "1AC": { total_seats: 18, available_seats: 18, tatkal_seats: 4, fare: 5200, waitlist_seats: 10, rac_seats: 8, tatkal_fare_multiplier: 1.4 },
      "2AC": { total_seats: 80, available_seats: 80, tatkal_seats: 16, fare: 2980, waitlist_seats: 40, rac_seats: 20, tatkal_fare_multiplier: 1.35 },
      "3AC": { total_seats: 240, available_seats: 240, tatkal_seats: 48, fare: 2200, waitlist_seats: 120, rac_seats: 50, tatkal_fare_multiplier: 1.35 },
      "Sleeper": { total_seats: 400, available_seats: 400, tatkal_seats: 80, fare: 1120, waitlist_seats: 200, rac_seats: 80, tatkal_fare_multiplier: 1.3 }
    },
    route_stations: [
      { station_code: "LKO", station_name: "Lucknow", departure_time: "08:00", day: 0, distance_from_source: 0 },
      { station_code: "ALD", station_name: "Prayagraj Jn", arrival_time: "10:45", departure_time: "10:50", halt_duration: 5, day: 0, distance_from_source: 200 },
      { station_code: "BXR", station_name: "Buxar", arrival_time: "13:50", departure_time: "13:52", halt_duration: 2, day: 0, distance_from_source: 438 },
      { station_code: "BWN", station_name: "Barddhaman", arrival_time: "22:35", departure_time: "22:40", halt_duration: 5, day: 0, distance_from_source: 842 },
      { station_code: "HWH", station_name: "Howrah Junction", arrival_time: "23:30", day: 0, distance_from_source: 908 }
    ]
  }
];

export default sampleTrains;

