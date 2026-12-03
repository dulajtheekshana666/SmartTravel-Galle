import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import Destination from "./models/Destination.js";
import Accommodation from "./models/Accommodation.js";
import SavedPlan from "./models/SavedPlan.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smarttravel";

// Connect to MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB (smarttravel)"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err.message));

// Health Check Route
app.get("/", (req, res) => {
  res.json({
    status: "SmartTravel Backend API Running",
    pilotArea: "Galle, Sri Lanka",
  });
});

// ================= DESTINATIONS API =================
// GET all destinations (supports ?district=Galle&category=Beach)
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

// POST add a new destination (Expandable to other districts)
app.post("/api/destinations", async (req, res) => {
  try {
    const created = await Destination.create(req.body);
    res.status(201).json(created);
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

app.post("/api/accommodations", async (req, res) => {
  try {
    const created = await Accommodation.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ================= SAVED PLANS API =================
app.get("/api/plans", async (req, res) => {
  try {
    const plans = await SavedPlan.find().sort({ createdAt: -1 });
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/plans", async (req, res) => {
  try {
    const plan = await SavedPlan.create(req.body);
    res.status(201).json(plan);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/plans/:id", async (req, res) => {
  try {
    const updated = await SavedPlan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/plans/:id", async (req, res) => {
  try {
    await SavedPlan.findByIdAndDelete(req.params.id);
    res.json({ message: "Plan deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 SmartTravel Server running on http://localhost:${PORT}`);
});