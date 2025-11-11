import mongoose from "mongoose";

const operatorSchema = new mongoose.Schema({
  operator: { type: String, required: true, unique: true },
  division: { type: String, required: true },
  tollfree_no: { type: String, required: true }
});

export default mongoose.model("Operator", operatorSchema);
