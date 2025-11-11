import express from "express";
import Operator from "../models/operatorModel.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// ✅ Public - View all operators
router.get("/", async (req, res) => {
  try {
    const operators = await Operator.find();
    res.json(operators);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Admin only - Add operator
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const operator = new Operator(req.body);
    await operator.save();
    res.status(201).json(operator);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ✅ Admin only - Update operator
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const updated = await Operator.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ✅ Admin only - Delete operator
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Operator.findByIdAndDelete(req.params.id);
    res.json({ message: "Operator deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
