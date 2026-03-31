const Attendence = require("../models/Attendence");
const User = require("../models/User");

// Mark Attendance (for admin to mark for any user)
exports.markAttendence = async (req, res) => {
  try {
    const { userId, status } = req.body;

    // Validate input
    if (!userId || !status) {
      return res.status(400).json({ message: "User ID and status are required" });
    }

    // Validate status
    if (!["Present", "Absent"].includes(status)) {
      return res.status(400).json({ message: "Invalid status. Must be Present or Absent" });
    }

    // Check if user exists
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ message: "User not found" });
    }

    const attendance = await Attendence.create({
      user: userId,
      status,
    });

    res.status(201).json(attendance);
  } catch (error) {
    console.error("Error marking attendance:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get User Attendance
exports.getUserAttendence = async (req, res) => {
  try {
    const attendence = await Attendence.find({
      user: req.params.id,
    }).populate("user", "name email");

    res.json(attendence);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark own attendance (for regular users)
exports.markMyAttendence = async (req, res) => {
  try {
    const { status } = req.body;
    const userId = req.user.id;

    // Validate status
    if (!["Present", "Absent"].includes(status)) {
      return res.status(400).json({ message: "Invalid status. Must be Present or Absent" });
    }

    const attendance = await Attendence.create({
      user: userId,
      status,
    });

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get my attendance (for logged in users)
exports.getMyAttendence = async (req, res) => {
  try {
    const userId = req.user.id;
    const attendence = await Attendence.find({
      user: userId,
    }).sort({ createdAt: -1 });

    res.json(attendence);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all attendance records (for admin)
exports.getAllAttendance = async (req, res) => {
  try {
    const attendence = await Attendence.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    res.json(attendence);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
