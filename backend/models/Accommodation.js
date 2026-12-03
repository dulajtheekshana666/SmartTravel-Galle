import mongoose from "mongoose";

const accommodationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    district: { type: String, default: "Galle", index: true },
    type: {
      type: String,
      enum: ["Hotel", "Cabana", "Guesthouse"],
      required: true,
    },
    location: { type: String, required: true },
    pricePerNight: { type: Number, required: true },
    priceDisplay: { type: String, required: true },
    rating: { type: String, default: "4.5 ★" },
    amenities: [{ type: String }],
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Accommodation", accommodationSchema);