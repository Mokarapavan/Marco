import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    subscription: { type: String, default: "free" },
    avatarUrl: { type: String, default: "" },
    bio: { type: String, default: "" },
    country: { type: String, default: "" },
    visibility: { type: String, default: "public" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
