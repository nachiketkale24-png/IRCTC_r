import Ticket from "../models/ticketModel.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// Get PNR status (Public endpoint)
export const getPNRStatus = asyncHandler(async (req, res) => {
  const { pnr } = req.params;

  const ticket = await Ticket.findOne({ pnr })
    .populate("train_id", "train_number train_name train_type operator")
    .populate("cust_id", "fname lname email");

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: "PNR not found. Please check your PNR number."
    });
  }

  // Calculate current status
  const currentStatus = ticket.booking_status;
  const chartStatus = ticket.chart_status;

  // Prepare passenger details
  const passengers = ticket.passengers.map(p => ({
    name: p.name,
    age: p.age,
    gender: p.gender,
    berth_type: p.berth_type,
    seat_number: p.seat_number || "Not Allotted",
    concession_type: p.concession_type
  }));

  res.json({
    success: true,
    data: {
      pnr: ticket.pnr,
      train: {
        number: ticket.train_number,
        name: ticket.train_name,
        type: ticket.train_id?.train_type
      },
      journey: {
        source: {
          code: ticket.source.code,
          name: ticket.source.name
        },
        destination: {
          code: ticket.destination.code,
          name: ticket.destination.name
        },
        date: ticket.journey_date,
        class: ticket.class_type
      },
      booking_status: currentStatus,
      chart_status: chartStatus,
      passengers,
      fare: {
        total: ticket.total_fare,
        cancellation_charge: ticket.cancellation_status.cancellation_charge,
        refund_amount: ticket.cancellation_status.refund_amount
      },
      booking_date: ticket.createdAt,
      booking_type: ticket.booking_type,
      cancellation_status: ticket.cancellation_status.is_cancelled
    }
  });
});

