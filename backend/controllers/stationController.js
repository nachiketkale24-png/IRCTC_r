import Station from "../models/stationModel.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// Get all stations
export const getAllStations = asyncHandler(async (req, res) => {
  const { search, limit = 100 } = req.query;

  let query = {};

  if (search) {
    query.$or = [
      { station_code: { $regex: search.toUpperCase(), $options: "i" } },
      { station_name: { $regex: search, $options: "i" } },
      { city: { $regex: search, $options: "i" } }
    ];
  }

  const stations = await Station.find(query)
    .limit(parseInt(limit))
    .sort({ station_name: 1 });

  res.json({
    success: true,
    data: stations,
    count: stations.length
  });
});

// Get station by code
export const getStationByCode = asyncHandler(async (req, res) => {
  const station = await Station.findOne({ 
    station_code: req.params.code.toUpperCase() 
  });

  if (!station) {
    return res.status(404).json({
      success: false,
      message: "Station not found"
    });
  }

  res.json({
    success: true,
    data: station
  });
});

// Admin: Create station
export const createStation = asyncHandler(async (req, res) => {
  const station = await Station.create(req.body);
  res.status(201).json({
    success: true,
    data: station
  });
});

// Admin: Update station
export const updateStation = asyncHandler(async (req, res) => {
  const station = await Station.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!station) {
    return res.status(404).json({
      success: false,
      message: "Station not found"
    });
  }

  res.json({
    success: true,
    data: station
  });
});

// Admin: Delete station
export const deleteStation = asyncHandler(async (req, res) => {
  const station = await Station.findByIdAndDelete(req.params.id);

  if (!station) {
    return res.status(404).json({
      success: false,
      message: "Station not found"
    });
  }

  res.json({
    success: true,
    message: "Station deleted successfully"
  });
});

