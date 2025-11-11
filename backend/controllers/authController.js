import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Customer from "../models/customerModel.js";
import dotenv from "dotenv";

dotenv.config();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const register = async (req, res) => {
  try {
    const { fname, lname, email, password, age, contacts } = req.body;

    const existingUser = await Customer.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const newUser = await Customer.create({
    fname, lname, email, password, age, contacts
    });


    res.status(201).json({
      message: "Registered successfully",
      token: generateToken(newUser._id),
      user: { id: newUser._id, email: newUser.email, fname: newUser.fname }
    });
  } catch (error) {
    res.status(500).json({ message: "Error registering", error });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await Customer.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    //console.log("Found user:", user);
    //console.log("Plain password:", password);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    res.json({
      message: "Login successful",
      token: generateToken(user._id),
      user: { id: user._id, email: user.email, fname: user.fname }
    });
  } catch (error) {
    res.status(500).json({ message: "Error logging in", error });
  }
};
