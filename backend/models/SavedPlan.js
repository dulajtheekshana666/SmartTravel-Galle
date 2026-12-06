import mongoose from "mongoose";

const savedPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    name: { type: String, required: true },
    createdAt: { type: String, required: true },
    budget: { type: Number, default: 25000 },
    days: { type: Number, default: 1 },
    travellers: { type: Number, default: 2 },
    transport: { type: String, default: "Tuk-Tuk" },
    selectedStay: { type: Object, default: null },
    stops: [{ type: Object, required: true }],
  },
  { timestamps: true }
);

export default mongoose.model("SavedPlan", savedPlanSchema);