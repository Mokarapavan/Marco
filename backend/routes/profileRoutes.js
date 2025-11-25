import express from "express";
import auth from "../middleware/auth.js";
import User from "../models/user.js";

const router = express.Router();

// GET PROFILE
router.get("/", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user)
      return res.status(404).json({ error: "User not found" });

    res.json({
      name: user.name,
      email: user.email,
      phone: user.phone,
      bio: user.bio,
      country: user.country,
      createdAt: user.createdAt,
    });
  } catch (err) {
    console.error("Profile GET error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// UPDATE PROFILE
router.patch("/", auth, async (req, res) => {
  try {
    const allowed = ["name", "phone", "bio", "country"];
    const updates = {};

    allowed.forEach(key => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true }
    ).select("-password");

    res.json(user);
  } catch (err) {
    console.error("Profile PATCH error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
