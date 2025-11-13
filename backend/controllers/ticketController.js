import Ticket from "../models/ticketModel.js";
import Train from "../models/trainModel.js";
import Payment from "../models/paymentModel.js";
import Concession from "../models/concessionModel.js";
import generatePNR from "../utils/generatePNR.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// Calculate fare with concessions
const calculateFare = async (baseFare, passengers) => {
  let totalFare = 0;

  for (const passenger of passengers) {
    let passengerFare = baseFare;

    if (passenger.concession_type && passenger.concession_type !== "None") {
      const concession = await Concession.findOne({
        concession_type: passenger.concession_type,
        is_active: true
      });

      if (concession) {
        const discount = (baseFare * concession.discount_percentage) / 100;
        passengerFare = baseFare - discount;
        passenger.concession_percentage = concession.discount_percentage;
      }
    }

    totalFare += passengerFare;
  }

  return totalFare;
};

// Determine booking status based on availability
const determineBookingStatus = (availableSeats, requestedSeats) => {
  if (availableSeats >= requestedSeats) {
    return "Confirmed";
  } else if (availableSeats > 0) {
    return "RAC"; // Reservation Against Cancellation
  } else {
    return "Waitlist";
  }
};

// Book ticket
export const bookTicket = asyncHandler(async (req, res) => {
  const { 
    train_id, 
    source, 
    destination, 
    journey_date, 
    class_type, 
    passengers,
    flexible_date,
    booking_type,
    payment_mode,
    quota
  } = req.body;
  
  const allowedQuotas = ["General", "Tatkal", "Ladies", "Premium Tatkal"];
  const requestedQuota = (quota || "General").toString().trim();
  const quotaType = allowedQuotas.includes(requestedQuota) ? requestedQuota : "General";

  const train = await Train.findById(train_id);
  if (!train) {
    return res.status(404).json({
      success: false,
      message: "Train not found"
    });
  }

  const selectedClass = train.classes[class_type];
  if (!selectedClass) {
    return res.status(400).json({
      success: false,
      message: "Invalid class type"
    });
  }

  // Check if train runs on the selected date
  const journeyDate = new Date(journey_date);
  const dayOfWeek = journeyDate.getDay();
  const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const dayName = dayNames[dayOfWeek];

  if (!train.running_days[dayName]) {
    return res.status(400).json({
      success: false,
      message: "Train does not run on selected date"
    });
  }

  // Check availability for the date
  const bookingQueryBase = {
    train_id,
    journey_date: journeyDate,
    class_type
  };

  const confirmedStatuses = ["Confirmed", "RAC"];

  // General quota availability
  const generalCapacity = selectedClass.total_seats ?? selectedClass.available_seats;
  const generalBooked = await Ticket.countDocuments({
    ...bookingQueryBase,
    quota: { $ne: "Tatkal" },
    booking_status: { $in: confirmedStatuses }
  });
  const generalAvailableSeats = Math.max(0, generalCapacity - generalBooked);

  // Tatkal quota availability
  const tatkalCapacity = selectedClass.tatkal_seats || 0;
  const tatkalBooked = await Ticket.countDocuments({
    ...bookingQueryBase,
    quota: "Tatkal",
    booking_status: { $in: confirmedStatuses }
  });
  const tatkalAvailableSeats = Math.max(0, tatkalCapacity - tatkalBooked);

  let availableSeats = generalAvailableSeats;
  if (quotaType === "Tatkal") {
    if (tatkalCapacity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Tatkal quota not available for this class"
      });
    }
    availableSeats = tatkalAvailableSeats;
  }

  const requestedSeats = passengers.length;

  // Determine booking status
  const bookingStatus = determineBookingStatus(availableSeats, requestedSeats);

  // Calculate total fare
  const baseFare = quotaType === "Tatkal"
    ? Math.round(selectedClass.fare * (selectedClass.tatkal_fare_multiplier || 1.3))
    : selectedClass.fare;
  const totalFare = await calculateFare(baseFare, passengers);

  // Generate PNR
  let pnr;
  let isUnique = false;
  while (!isUnique) {
    pnr = generatePNR();
    const existing = await Ticket.findOne({ pnr });
    if (!existing) isUnique = true;
  }

  // Create ticket
  const ticket = await Ticket.create({
    pnr,
    cust_id: req.user._id,
    train_id,
    train_number: train.train_number,
    train_name: train.train_name,
    source: {
      code: source.code || source,
      name: source.name || source
    },
    destination: {
      code: destination.code || destination,
      name: destination.name || destination
    },
    journey_date: journeyDate,
    class_type,
    quota: quotaType,
    passengers: passengers.map(p => ({
      ...p,
      berth_type: bookingStatus === "Confirmed" ? "Confirmed" : 
                  bookingStatus === "RAC" ? "RAC" : "Waitlist",
      seat_number: bookingStatus === "Confirmed" ? null : 
                   bookingStatus === "RAC" ? `RAC${Math.floor(Math.random() * 100)}` : 
                   `WL${Math.floor(Math.random() * 100)}`
    })),
    total_fare: totalFare,
    booking_status: bookingStatus,
    flexible_date: flexible_date || false,
    booking_type: quotaType === "Tatkal" ? "Tatkal" : (booking_type || "Normal")
  });

  // Create payment record
  const payment = await Payment.create({
    ticket: ticket._id,
    cust_id: req.user._id,
    mode: payment_mode || "UPI",
    amount: totalFare,
    payment_status: bookingStatus === "Waitlist" ? "Pending" : "Success"
  });

  res.status(201).json({
    success: true,
    message: "Ticket booked successfully",
    data: {
      ticket,
      payment,
      booking_status: bookingStatus
    }
  });
});

// Get user's tickets
export const getMyTickets = asyncHandler(async (req, res) => {
  const { status, limit = 20, page = 1 } = req.query;

  const query = { cust_id: req.user._id };
  if (status) {
    query.booking_status = status;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const tickets = await Ticket.find(query)
    .populate("train_id", "train_number train_name train_type operator")
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(skip);

  const total = await Ticket.countDocuments(query);

  res.json({
    success: true,
    data: tickets,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
});

// Get ticket by ID
export const getTicketById = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id)
    .populate("train_id")
    .populate("cust_id", "fname lname email");

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found"
    });
  }

  // Check if user owns the ticket or is admin
  if (ticket.cust_id._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Not authorized to view this ticket"
    });
  }

  const payment = await Payment.findOne({ ticket: ticket._id });

  res.json({
    success: true,
    data: {
      ticket,
      payment
    }
  });
});

// Cancel ticket
export const cancelTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { cancel_all_passengers } = req.body; // For partial cancellation

  const ticket = await Ticket.findById(id);
  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: "Ticket not found"
    });
  }

  if (ticket.cust_id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to cancel this ticket"
    });
  }

  if (ticket.cancellation_status.is_cancelled) {
    return res.status(400).json({
      success: false,
      message: "Ticket already cancelled"
    });
  }

  // Calculate cancellation charges
  const journeyDate = new Date(ticket.journey_date);
  const now = new Date();
  const hoursUntilJourney = (journeyDate - now) / (1000 * 60 * 60);

  let cancellationCharge = 0;
  let refundAmount = ticket.total_fare;

  // Cancellation policy (can be enhanced)
  if (hoursUntilJourney > 48) {
    cancellationCharge = ticket.total_fare * 0.1; // 10% charge
  } else if (hoursUntilJourney > 24) {
    cancellationCharge = ticket.total_fare * 0.25; // 25% charge
  } else if (hoursUntilJourney > 12) {
    cancellationCharge = ticket.total_fare * 0.5; // 50% charge
  } else {
    cancellationCharge = ticket.total_fare * 0.75; // 75% charge
  }

  refundAmount = ticket.total_fare - cancellationCharge;

  // Update ticket
  ticket.cancellation_status = {
    is_cancelled: true,
    cancelled_at: new Date(),
    cancellation_charge: cancellationCharge,
    refund_amount: refundAmount
  };

  if (cancel_all_passengers !== false) {
    ticket.booking_status = "Cancelled";
    ticket.passengers.forEach(p => {
      p.berth_type = "Cancelled";
    });
  } else {
    ticket.booking_status = "Partially Cancelled";
  }

  await ticket.save();

  // Update payment
  await Payment.findOneAndUpdate(
    { ticket: ticket._id },
    { 
      payment_status: cancel_all_passengers !== false ? "Refunded" : "Partially Refunded",
      refund_amount: refundAmount,
      refunded_at: new Date()
    }
  );

  res.json({
    success: true,
    message: "Ticket cancelled successfully",
    data: {
      cancellation_charge: cancellationCharge,
      refund_amount: refundAmount,
      ticket
    }
  });
});

