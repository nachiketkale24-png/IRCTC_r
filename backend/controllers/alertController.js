import Alert from "../models/alertModel.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// Get active alerts (Public)
export const getActiveAlerts = asyncHandler(async (req, res) => {
  const { target_audience } = req.query;
  
  const query = { 
    is_active: true,
    $or: [
      { end_date: { $exists: false } },
      { end_date: { $gte: new Date() } }
    ],
    start_date: { $lte: new Date() }
  };

  if (target_audience) {
    query.target_audience = { $in: ["All", target_audience] };
  }

  const alerts = await Alert.find(query)
    .sort({ priority: -1, createdAt: -1 })
    .limit(10);

  res.json({
    success: true,
    data: alerts,
    count: alerts.length
  });
});

// Admin: Get all alerts
export const getAllAlerts = asyncHandler(async (req, res) => {
  const alerts = await Alert.find()
    .sort({ priority: -1, createdAt: -1 });

  res.json({
    success: true,
    data: alerts
  });
});

// Admin: Create alert
export const createAlert = asyncHandler(async (req, res) => {
  const alert = await Alert.create(req.body);
  res.status(201).json({
    success: true,
    data: alert
  });
});

// Admin: Update alert
export const updateAlert = asyncHandler(async (req, res) => {
  const alert = await Alert.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!alert) {
    return res.status(404).json({
      success: false,
      message: "Alert not found"
    });
  }

  res.json({
    success: true,
    data: alert
  });
});

// Admin: Delete alert
export const deleteAlert = asyncHandler(async (req, res) => {
  const alert = await Alert.findByIdAndDelete(req.params.id);

  if (!alert) {
    return res.status(404).json({
      success: false,
      message: "Alert not found"
    });
  }

  res.json({
    success: true,
    message: "Alert deleted successfully"
  });
});

