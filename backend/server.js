import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import Destination from "./models/Destination.js";
import Accommodation from "./models/Accommodation.js";
import SavedPlan from "./models/SavedPlan.js";
import Booking from "./models/Booking.js";
import authRoutes from "./routes/authRoutes.js";
import { protect, adminOnly } from "./middleware/authMiddleware.js";

import Review from "./models/Review.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smarttravel";

// Serverless-safe MongoDB connection caching
let isConnected = false;
async function connectDB() {
  if (isConnected && mongoose.connection.readyState === 1) return;
  await mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });
  isConnected = true;
  console.log("✅ Connected to MongoDB (smarttravel)");
}

// Ensure DB is connected before every API request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err.message);
    res.status(500).json({ error: "Database connection failed: " + err.message });
  }
});


// ================= AUTH & WISHLIST API =================
app.use("/api/auth", authRoutes);

// ================= DESTINATIONS API =================
app.get("/api/destinations", async (req, res) => {
  try {
    const { district, category } = req.query;
    const filter = {};
    if (district) filter.district = district;
    if (category && category !== "All") filter.category = category;

    const list = await Destination.find(filter).sort({ createdAt: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Only: Add, Update, Delete Destination
app.post("/api/destinations", protect, adminOnly, async (req, res) => {
  try {
    const created = await Destination.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/destinations/:id", protect, adminOnly, async (req, res) => {
  try {
    const updated = await Destination.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/destinations/:id", protect, adminOnly, async (req, res) => {
  try {
    await Destination.findByIdAndDelete(req.params.id);
    res.json({ message: "Destination deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ================= ACCOMMODATIONS API =================
app.get("/api/accommodations", async (req, res) => {
  try {
    const { district, type } = req.query;
    const filter = {};
    if (district) filter.district = district;
    if (type && type !== "All") filter.type = type;

    const list = await Accommodation.find(filter).sort({ pricePerNight: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Only: Add, Update, Delete Accommodation
app.post("/api/accommodations", protect, adminOnly, async (req, res) => {
  try {
    const created = await Accommodation.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/accommodations/:id", protect, adminOnly, async (req, res) => {
  try {
    const updated = await Accommodation.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/accommodations/:id", protect, adminOnly, async (req, res) => {
  try {
    await Accommodation.findByIdAndDelete(req.params.id);
    res.json({ message: "Accommodation deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ================= SAVED PLANS API (User-Protected) =================
app.get("/api/plans", protect, async (req, res) => {
  try {
    const plans = await SavedPlan.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/plans", protect, async (req, res) => {
  try {
    const plan = await SavedPlan.create({ ...req.body, user: req.user._id });
    res.status(201).json(plan);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/plans/:id", protect, async (req, res) => {
  try {
    const updated = await SavedPlan.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/plans/:id", protect, async (req, res) => {
  try {
    await SavedPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: "Plan deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ================= BOOKINGS API =================
app.get("/api/bookings", protect, async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { user: req.user._id };
    const bookings = await Booking.find(query)
      .populate("accommodation", "name location priceDisplay image")
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/bookings", protect, async (req, res) => {
  try {
    const booking = await Booking.create({ ...req.body, user: req.user._id });
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/bookings/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ================= VERIFIED REVIEWS & RATINGS API =================
app.get("/api/reviews/:placeId", async (req, res) => {
  try {
    const reviews = await Review.find({ placeId: req.params.placeId }).sort({
      createdAt: -1,
    });
    const count = reviews.length;
    const averageRating =
      count > 0
        ? Number(
            (reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
          )
        : 0;

    res.json({ reviews, averageRating, count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/reviews", protect, async (req, res) => {
  try {
    const { placeId, placeName, rating, comment } = req.body;
    if (!placeId || !placeName || !rating || !comment?.trim()) {
      return res.status(400).json({ error: "Rating and review comment are required." });
    }

    // Upsert: update user's existing review for this place or create a new one
    const review = await Review.findOneAndUpdate(
      { placeId, user: req.user._id },
      {
        placeId,
        placeName,
        user: req.user._id,
        userName: req.user.name,
        rating: Number(rating),
        comment: comment.trim(),
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/reviews/:id", protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ error: "Review not found" });

    if (
      review.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ error: "Not authorized to delete this review" });
    }

    await review.deleteOne();
    res.json({ message: "Review deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 SmartTravel Server running on http://localhost:${PORT}`);
});