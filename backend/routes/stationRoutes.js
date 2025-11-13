import express from "express";
import {
  getAllStations,
  getStationByCode,
  createStation,
  updateStation,
  deleteStation
} from "../controllers/stationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllStations);
router.get("/:code", getStationByCode);

// Admin routes
router.post("/", protect, adminOnly, createStation);
router.put("/:id", protect, adminOnly, updateStation);
router.delete("/:id", protect, adminOnly, deleteStation);

export default router;

