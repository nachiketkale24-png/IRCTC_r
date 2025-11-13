import express from "express";
import {
  getActiveAlerts,
  getAllAlerts,
  createAlert,
  updateAlert,
  deleteAlert
} from "../controllers/alertController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Public route
router.get("/", getActiveAlerts);

// Admin routes
router.get("/all", protect, adminOnly, getAllAlerts);
router.post("/", protect, adminOnly, createAlert);
router.put("/:id", protect, adminOnly, updateAlert);
router.delete("/:id", protect, adminOnly, deleteAlert);

export default router;

