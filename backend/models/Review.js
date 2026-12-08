import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    placeId: { type: String, required: true, index: true },
    placeName: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

export default mongoose.model("Review", reviewSchema);