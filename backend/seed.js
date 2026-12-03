import mongoose from "mongoose";
import dotenv from "dotenv";
import Destination from "./models/Destination.js";
import Accommodation from "./models/Accommodation.js";
import { destinations } from "../frontend/src/data/destinations.js";
import { accommodations } from "../frontend/src/data/accommodations.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB for seeding...");

    await Destination.deleteMany({});
    await Accommodation.deleteMany({});

    const galleDestinations = destinations.map(({ id, ...rest }) => ({
      ...rest,
      district: "Galle",
    }));

    const galleAccommodations = accommodations.map(({ id, ...rest }) => ({
      ...rest,
      district: "Galle",
    }));

    const insertedPlaces = await Destination.insertMany(galleDestinations);
    const insertedStays = await Accommodation.insertMany(galleAccommodations);

    console.log(`🎉 Uploaded ${insertedPlaces.length} Galle Visiting Places!`);
    console.log(`🏨 Uploaded ${insertedStays.length} Galle Accommodations!`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
    process.exit(1);
  }
}

seedDatabase();