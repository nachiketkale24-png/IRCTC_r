import express from "express";
import Customer from "../models/customerModel.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// ✅ Admin only - View all customers
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const customers = await Customer.find().select("-password");
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Public - Register new customer
router.post("/", async (req, res) => {
  try {
    const customer = new Customer(req.body);
    await customer.save();
    res.status(201).json(customer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
