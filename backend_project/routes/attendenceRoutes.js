const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const Attendence = require("../models/Attendence");
const {
  markAttendence,
  getUserAttendence,
  getAllAttendance,
} = require("../controllers/attendenceController");

// Admin marks attendance for any user
router.post("/mark", auth, markAttendence);

// User marks their own attendance (using token's user ID)
router.post("/mark-mine", auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    const attendance = await Attendence.create({
      user: req.user.id,
      status,
    });

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// User gets their own attendance records
router.get("/my-attendance", auth, async (req, res) => {
  try {
    const attendance = await Attendence.find({ user: req.user.id })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/user/:id", auth, getUserAttendence);

// Get all attendance records (for admin)
router.get("/all", auth, getAllAttendance);

module.exports = router;
