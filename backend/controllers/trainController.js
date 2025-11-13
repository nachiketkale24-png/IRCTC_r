import Train from "../models/trainModel.js";
import Ticket from "../models/ticketModel.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// Get all trains (with optional filters)
export const getAllTrains = asyncHandler(async (req, res) => {
  const { 
    source, 
    destination, 
    date, 
    class_type, 
    train_type,
    operator,
    limit = 50,
    page = 1
  } = req.query;

  const query = { is_active: true };

  // Filter by source and destination
  if (source && destination) {
    query.$or = [
      {
        "source_station.code": source.toUpperCase(),
        "destination_station.code": destination.toUpperCase()
      },
      {
        "route_stations.station_code": source.toUpperCase(),
        "route_stations.station_code": destination.toUpperCase()
      }
    ];
  }

  // Filter by train type
  if (train_type) {
    query.train_type = train_type;
  }

  // Filter by operator
  if (operator) {
    query.operator = operator;
  }

  // Check running days if date is provided
  if (date) {
    const journeyDate = new Date(date);
    const dayOfWeek = journeyDate.getDay();
    const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const dayName = dayNames[dayOfWeek];
    query[`running_days.${dayName}`] = true;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const trains = await Train.find(query)
    .select("-route_stations") // Exclude route_stations for list view
    .limit(parseInt(limit))
    .skip(skip)
    .sort({ train_name: 1 });

  const total = await Train.countDocuments(query);

  // Get availability for each train if date and class are provided
  let trainsWithAvailability = trains;
  if (date && class_type) {
    const journeyDateObj = new Date(date);
    trainsWithAvailability = await Promise.all(
      trains.map(async (train) => {
        const classInfo = train.classes[class_type];
        if (classInfo) {
          const generalCapacity = classInfo.total_seats ?? classInfo.available_seats;
          const tatkalCapacity = classInfo.tatkal_seats || 0;

          const generalBooked = await Ticket.countDocuments({
            train_id: train._id,
            journey_date: journeyDateObj,
            class_type,
            quota: { $ne: "Tatkal" },
            booking_status: { $in: ["Confirmed", "RAC"] }
          });

          const tatkalBooked = await Ticket.countDocuments({
            train_id: train._id,
            journey_date: journeyDateObj,
            class_type,
            quota: "Tatkal",
            booking_status: { $in: ["Confirmed", "RAC"] }
          });

          return {
            ...train.toObject(),
            availability: {
              general: {
                available: Math.max(0, generalCapacity - generalBooked),
                total: generalCapacity,
                fare: classInfo.fare
              },
              tatkal: {
                available: Math.max(0, tatkalCapacity - tatkalBooked),
                total: tatkalCapacity,
                fare: Math.round(classInfo.fare * (classInfo.tatkal_fare_multiplier || 1.3))
              },
              waitlist: classInfo.waitlist_seats,
              rac: classInfo.rac_seats
            }
          };
        }
        return train.toObject();
      })
    );
  }

  res.json({
    success: true,
    data: trainsWithAvailability,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
});

// Get train by ID with full details
export const getTrainById = asyncHandler(async (req, res) => {
  const train = await Train.findById(req.params.id);
  
  if (!train) {
    return res.status(404).json({
      success: false,
      message: "Train not found"
    });
  }

  res.json({
    success: true,
    data: train
  });
});

// Search trains by source and destination
export const searchTrains = asyncHandler(async (req, res) => {
  const { source, destination, date, flexible_date, class_type, quota } = req.query;

  if (!source || !destination) {
    return res.status(400).json({
      success: false,
      message: "Source and destination are required"
    });
  }

  const sourceCode = source.toUpperCase();
  const destCode = destination.toUpperCase();

  // Find trains that pass through both source and destination
  // First, find trains with direct source-destination match
  const directTrains = await Train.find({
    is_active: true,
    "source_station.code": sourceCode,
    "destination_station.code": destCode
  });

  // Find trains that have both stations in route_stations
  const routeTrains = await Train.find({
    is_active: true,
    "route_stations.station_code": { $in: [sourceCode, destCode] }
  });

  // Combine and deduplicate
  const allTrains = [...directTrains];
  routeTrains.forEach(train => {
    if (!allTrains.find(t => t._id.toString() === train._id.toString())) {
      allTrains.push(train);
    }
  });

  // Filter trains where source comes before destination in route
  const validTrains = allTrains.filter(train => {
    // Direct route match
    if (train.source_station.code === sourceCode && 
        train.destination_station.code === destCode) {
      return true;
    }

    // Check route stations
    const sourceIndex = train.route_stations.findIndex(
      s => s.station_code === sourceCode
    );
    const destIndex = train.route_stations.findIndex(
      s => s.station_code === destCode
    );

    // Both stations must exist and source must come before destination
    return sourceIndex !== -1 && destIndex !== -1 && sourceIndex < destIndex;
  });

  // Check running days if date is provided
  let filteredTrains = validTrains;
  if (date) {
    const journeyDate = new Date(date);
    const dayOfWeek = journeyDate.getDay();
    const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const dayName = dayNames[dayOfWeek];
    
    filteredTrains = validTrains.filter(train => train.running_days[dayName]);
  }

  // Get availability for each train
  const trainsWithAvailability = await Promise.all(
    filteredTrains.map(async (train) => {
      const sourceStation = train.route_stations.find(s => s.station_code === sourceCode) ||
                           { station_name: train.source_station.name };
      const destStation = train.route_stations.find(s => s.station_code === destCode) ||
                         { station_name: train.destination_station.name };

      let availability = {};
      const classInfo = class_type ? train.classes[class_type] : null;
      if (date && class_type && classInfo) {
        const journeyDate = new Date(date);
        const generalCapacity = classInfo.total_seats ?? classInfo.available_seats;
        const tatkalCapacity = classInfo.tatkal_seats || 0;

        const generalBooked = await Ticket.countDocuments({
          train_id: train._id,
          journey_date: journeyDate,
          class_type,
          quota: { $ne: "Tatkal" },
          booking_status: { $in: ["Confirmed", "RAC"] }
        });

        const tatkalBooked = await Ticket.countDocuments({
          train_id: train._id,
          journey_date: journeyDate,
          class_type,
          quota: "Tatkal",
          booking_status: { $in: ["Confirmed", "RAC"] }
        });

        availability = {
          general: {
            available: Math.max(0, generalCapacity - generalBooked),
            total: generalCapacity,
            fare: classInfo.fare
          },
          tatkal: {
            available: Math.max(0, tatkalCapacity - tatkalBooked),
            total: tatkalCapacity,
            fare: Math.round(classInfo.fare * (classInfo.tatkal_fare_multiplier || 1.3))
          },
          waitlist: classInfo.waitlist_seats,
          rac: classInfo.rac_seats
        };
      } else if (class_type && classInfo) {
        availability = {
          general: {
            fare: classInfo.fare,
            total: classInfo.total_seats ?? classInfo.available_seats
          },
          tatkal: {
            fare: Math.round(classInfo.fare * (classInfo.tatkal_fare_multiplier || 1.3)),
            total: classInfo.tatkal_seats || 0
          }
        };
      }

      return {
        train_id: train._id,
        train_number: train.train_number,
        train_name: train.train_name,
        train_type: train.train_type,
        source: {
          code: sourceCode,
          name: sourceStation.station_name,
          departure_time: sourceStation.departure_time || train.route_stations[0]?.departure_time
        },
        destination: {
          code: destCode,
          name: destStation.station_name,
          arrival_time: destStation.arrival_time || train.route_stations[train.route_stations.length - 1]?.arrival_time
        },
        duration: train.duration,
        distance: train.total_distance,
        classes: train.classes,
        availability,
        quota_selected: quota || "General",
        operator: train.operator
      };
    })
  );

  res.json({
    success: true,
    data: trainsWithAvailability,
    count: trainsWithAvailability.length
  });
});

// Get seat availability/charts
export const getSeatAvailability = asyncHandler(async (req, res) => {
  const { train_id, date, class_type, source, destination, quota } = req.query;

  if (!train_id || !date || !class_type) {
    return res.status(400).json({
      success: false,
      message: "train_id, date, and class_type are required"
    });
  }

  const train = await Train.findById(train_id);
  if (!train) {
    return res.status(404).json({
      success: false,
      message: "Train not found"
    });
  }

  const classInfo = train.classes[class_type];
  if (!classInfo) {
    return res.status(400).json({
      success: false,
      message: "Invalid class type"
    });
  }

  const journeyDate = new Date(date);

  const generalCapacity = classInfo.total_seats ?? classInfo.available_seats;
  const tatkalCapacity = classInfo.tatkal_seats || 0;

  const generalBooked = await Ticket.countDocuments({
    train_id,
    journey_date: journeyDate,
    class_type,
    quota: { $ne: "Tatkal" },
    booking_status: { $in: ["Confirmed", "RAC"] }
  });

  const tatkalBooked = await Ticket.countDocuments({
    train_id,
    journey_date: journeyDate,
    class_type,
    quota: "Tatkal",
    booking_status: { $in: ["Confirmed", "RAC"] }
  });

  const waitlistTickets = await Ticket.countDocuments({
    train_id,
    journey_date: journeyDate,
    class_type,
    booking_status: "Waitlist"
  });

  const availabilityInfo = {
    general: {
      available: Math.max(0, generalCapacity - generalBooked),
      booked: generalBooked,
      total_seats: generalCapacity,
      fare: classInfo.fare
    },
    tatkal: {
      available: Math.max(0, tatkalCapacity - tatkalBooked),
      booked: tatkalBooked,
      total_seats: tatkalCapacity,
      fare: Math.round(classInfo.fare * (classInfo.tatkal_fare_multiplier || 1.3))
    },
    waitlist: waitlistTickets,
    rac: classInfo.rac_seats
  };

  const selectedQuota = (quota || "General");

  res.json({
    success: true,
    data: {
      train_number: train.train_number,
      train_name: train.train_name,
      date: journeyDate,
      class_type,
      quota: selectedQuota,
      availability: availabilityInfo,
      chart_status: "Not Prepared" // Can be enhanced to check actual chart status
    }
  });
});

// Get full train schedule with availability snapshot
export const getTrainSchedule = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date } = req.query;

  const train = await Train.findById(id);
  if (!train) {
    return res.status(404).json({
      success: false,
      message: "Train not found"
    });
  }

  const journeyDate = date ? new Date(date) : null;

  let availabilityByClass = {};
  if (journeyDate) {
    const classEntries = Object.entries(train.classes || {});
    availabilityByClass = await Promise.all(
      classEntries.map(async ([classType, classInfo]) => {
        const generalCapacity = classInfo.total_seats ?? classInfo.available_seats;
        const tatkalCapacity = classInfo.tatkal_seats || 0;

        const generalBooked = await Ticket.countDocuments({
          train_id: train._id,
          journey_date: journeyDate,
          class_type: classType,
          quota: { $ne: "Tatkal" },
          booking_status: { $in: ["Confirmed", "RAC"] }
        });

        const tatkalBooked = await Ticket.countDocuments({
          train_id: train._id,
          journey_date: journeyDate,
          class_type: classType,
          quota: "Tatkal",
          booking_status: { $in: ["Confirmed", "RAC"] }
        });

        return [
          classType,
          {
            general: {
              available: Math.max(0, generalCapacity - generalBooked),
              total: generalCapacity,
              fare: classInfo.fare
            },
            tatkal: {
              available: Math.max(0, tatkalCapacity - tatkalBooked),
              total: tatkalCapacity,
              fare: Math.round(classInfo.fare * (classInfo.tatkal_fare_multiplier || 1.3))
            },
            waitlist: classInfo.waitlist_seats,
            rac: classInfo.rac_seats
          }
        ];
      })
    );
    availabilityByClass = Object.fromEntries(availabilityByClass);
  }

  res.json({
    success: true,
    data: {
      train: {
        id: train._id,
        number: train.train_number,
        name: train.train_name,
        type: train.train_type,
        source: train.source_station,
        destination: train.destination_station,
        operator: train.operator,
        running_days: train.running_days,
        duration: train.duration,
        total_distance: train.total_distance
      },
      route: train.route_stations,
      availability: availabilityByClass,
      requested_date: journeyDate
    }
  });
});

// Get daily availability aggregated per class/quota
export const getTrainDailyAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({
      success: false,
      message: "date is required in YYYY-MM-DD format"
    });
  }

  const journeyDate = new Date(date);

  const train = await Train.findById(id);
  if (!train) {
    return res.status(404).json({
      success: false,
      message: "Train not found"
    });
  }

  const dayOfWeek = journeyDate.getDay();
  const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const dayName = dayNames[dayOfWeek];

  if (!train.running_days[dayName]) {
    return res.status(400).json({
      success: false,
      message: "Train does not run on selected date"
    });
  }

  const classEntries = Object.entries(train.classes || {});

  const availability = await Promise.all(
    classEntries.map(async ([classType, classInfo]) => {
      const generalCapacity = classInfo.total_seats ?? classInfo.available_seats;
      const tatkalCapacity = classInfo.tatkal_seats || 0;

      const generalBooked = await Ticket.countDocuments({
        train_id: train._id,
        journey_date: journeyDate,
        class_type: classType,
        quota: { $ne: "Tatkal" },
        booking_status: { $in: ["Confirmed", "RAC"] }
      });

      const tatkalBooked = await Ticket.countDocuments({
        train_id: train._id,
        journey_date: journeyDate,
        class_type: classType,
        quota: "Tatkal",
        booking_status: { $in: ["Confirmed", "RAC"] }
      });

      const waitlistCount = await Ticket.countDocuments({
        train_id: train._id,
        journey_date: journeyDate,
        class_type: classType,
        booking_status: "Waitlist"
      });

      return [
        classType,
        {
          general: {
            available: Math.max(0, generalCapacity - generalBooked),
            booked: generalBooked,
            total: generalCapacity,
            fare: classInfo.fare
          },
          tatkal: {
            available: Math.max(0, tatkalCapacity - tatkalBooked),
            booked: tatkalBooked,
            total: tatkalCapacity,
            fare: Math.round(classInfo.fare * (classInfo.tatkal_fare_multiplier || 1.3))
          },
          waitlist: waitlistCount,
          rac: classInfo.rac_seats
        }
      ];
    })
  );

  res.json({
    success: true,
    data: {
      train: {
        id: train._id,
        number: train.train_number,
        name: train.train_name
      },
      date: journeyDate,
      availability: Object.fromEntries(availability)
    }
  });
});

// Admin: Create train
export const createTrain = asyncHandler(async (req, res) => {
  const train = await Train.create(req.body);
  res.status(201).json({
    success: true,
    data: train
  });
});

// Admin: Update train
export const updateTrain = asyncHandler(async (req, res) => {
  const train = await Train.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!train) {
    return res.status(404).json({
      success: false,
      message: "Train not found"
    });
  }

  res.json({
    success: true,
    data: train
  });
});

// Admin: Delete train
export const deleteTrain = asyncHandler(async (req, res) => {
  const train = await Train.findByIdAndDelete(req.params.id);

  if (!train) {
    return res.status(404).json({
      success: false,
      message: "Train not found"
    });
  }

  res.json({
    success: true,
    message: "Train deleted successfully"
  });
});

