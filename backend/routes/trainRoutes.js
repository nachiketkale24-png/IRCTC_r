import express from "express";
import Train from "../models/trainModel.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// ✅ Public - View all trains
router.get("/", async (req, res) => {
  try {
    const trains = await Train.find();
    res.json(trains);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Admin only - Add new train
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const train = new Train(req.body);
    await train.save();
    res.status(201).json(train);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ✅ Admin only - Update train
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const train = await Train.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(train);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ✅ Admin only - Delete train
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Train.findByIdAndDelete(req.params.id);
    res.json({ message: "Train deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
