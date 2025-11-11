import mongoose from "mongoose";
import bcrypt from "bcryptjs"; // ✅ use bcryptjs instead of bcrypt

const customerSchema = new mongoose.Schema({
  fname: { type: String, required: true },
  lname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: Number,
  contacts: String,
  role: { type: String, enum: ["user", "admin"], default: "user" } // 👈 added role
});

// ✅ Hash password before saving
customerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ✅ Compare passwords
customerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("Customer", customerSchema);
