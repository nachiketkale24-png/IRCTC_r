// Validation middleware for request validation

export const validateTrainSearch = (req, res, next) => {
  const { source, destination, date } = req.query;
  
  if (!source || !destination) {
    return res.status(400).json({ 
      message: "Source and destination are required",
      error: "Missing required parameters"
    });
  }

  if (date) {
    const searchDate = new Date(date);
    if (isNaN(searchDate.getTime())) {
      return res.status(400).json({ 
        message: "Invalid date format. Use YYYY-MM-DD",
        error: "Invalid date"
      });
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (searchDate < today) {
      return res.status(400).json({ 
        message: "Cannot search for past dates",
        error: "Invalid date"
      });
    }
  }

  next();
};

export const validateBooking = (req, res, next) => {
  const { train_id, source, destination, journey_date, class_type, passengers } = req.body;

  if (!train_id || !source || !destination || !journey_date || !class_type) {
    return res.status(400).json({ 
      message: "Missing required fields: train_id, source, destination, journey_date, class_type",
      error: "Validation error"
    });
  }

  if (!passengers || !Array.isArray(passengers) || passengers.length === 0) {
    return res.status(400).json({ 
      message: "At least one passenger is required",
      error: "Validation error"
    });
  }

  if (passengers.length > 6) {
    return res.status(400).json({ 
      message: "Maximum 6 passengers allowed per booking",
      error: "Validation error"
    });
  }

  // Validate each passenger
  for (const passenger of passengers) {
    if (!passenger.name || !passenger.age || !passenger.gender) {
      return res.status(400).json({ 
        message: "Each passenger must have name, age, and gender",
        error: "Validation error"
      });
    }

    if (passenger.age < 0 || passenger.age > 120) {
      return res.status(400).json({ 
        message: "Invalid age for passenger",
        error: "Validation error"
      });
    }
  }

  const journeyDate = new Date(journey_date);
  if (isNaN(journeyDate.getTime())) {
    return res.status(400).json({ 
      message: "Invalid journey_date format",
      error: "Validation error"
    });
  }

  next();
};

export const validatePNR = (req, res, next) => {
  const { pnr } = req.params;
  
  if (!pnr || pnr.length !== 10) {
    return res.status(400).json({ 
      message: "PNR must be 10 characters long",
      error: "Invalid PNR format"
    });
  }

  next();
};

