import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const URI = process.env.MONGO_URI;

if (!URI) {
  console.error("❌ MONGO_URI missing in .env");
  process.exit(1);
}

const connectDB = async () => {
  try {
    await mongoose.connect(URI);
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB error:", err);
    process.exit(1);
  }
};

connectDB();
