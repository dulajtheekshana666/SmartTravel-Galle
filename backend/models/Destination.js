import mongoose from "mongoose";

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    district: { type: String, default: "Galle", index: true },
    category: {
      type: String,
      enum: ["Historical", "Beach", "Cultural", "Nature", "Adventure"],
      required: true,
    },
    location: { type: String, required: true },
    description: { type: String, required: true },
    duration: { type: String, default: "1.5 hours" },
    durationHours: { type: Number, default: 1.5 },
    fee: { type: String, default: "Free" },
    feeAmount: { type: Number, default: 0 },
    isIndoor: { type: Boolean, default: false },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    image: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Destination", destinationSchema);