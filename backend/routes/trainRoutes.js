import express from "express";
import {
  getAllTrains,
  getTrainById,
  searchTrains,
  getSeatAvailability,
  getTrainSchedule,
  getTrainDailyAvailability,
  createTrain,
  updateTrain,
  deleteTrain
} from "../controllers/trainController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import { validateTrainSearch } from "../middleware/validationMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllTrains);
router.get("/search", validateTrainSearch, searchTrains);
router.get("/availability", getSeatAvailability);
router.get("/:id/schedule", getTrainSchedule);
router.get("/:id/daily-availability", getTrainDailyAvailability);
router.get("/:id", getTrainById);

// Admin routes
router.post("/", protect, adminOnly, createTrain);
router.put("/:id", protect, adminOnly, updateTrain);
router.delete("/:id", protect, adminOnly, deleteTrain);

export default router;
