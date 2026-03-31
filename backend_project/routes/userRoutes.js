const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const { 
  getUsers, 
  getStudents, 
  deleteUser, 
  createStudent, 
  getPublicTeachers,
  getTeachers,
  getTeacher,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  assignClassSubject
} = require("../controllers/userController");
const Attendence = require("../models/Attendence");
const User = require("../models/User");

// Public routes first
router.get("/public/teachers", getPublicTeachers);

// Public stats endpoint for home page - no auth required
router.get("/public/stats", async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: "student" });
    const totalTeachers = await User.countDocuments({ role: "teacher" });
    
    // Get today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayAttendance = await Attendence.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow }
    });
    
    const presentToday = await Attendence.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow },
      status: "Present"
    });

    res.json({
      totalStudents,
      totalTeachers,
      todayAttendance,
      presentToday,
      attendancePercentage: todayAttendance > 0 ? Math.round((presentToday / todayAttendance) * 100) : 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// IMPORTANT: More specific routes must come BEFORE parameterized routes
router.get("/students", auth, role("teacher", "admin"), getStudents);
router.post("/student", auth, role("teacher"), createStudent);

// Then parameterized routes
router.get("/teachers", auth, role("admin"), getTeachers);
router.get("/teachers/:id", auth, role("admin"), getTeacher);
router.post("/teachers", auth, role("admin"), createTeacher);
router.put("/teachers/:id", auth, role("admin"), updateTeacher);
router.delete("/teachers/:id", auth, role("admin"), deleteTeacher);
router.put("/teachers/:id/assign", auth, role("admin"), assignClassSubject);

// General routes
router.get("/", auth, role("admin"), getUsers);
router.delete("/:id", auth, role("admin"), deleteUser);

module.exports = router;
