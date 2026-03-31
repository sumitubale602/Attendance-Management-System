const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");

const MONGO_URI = "mongodb://localhost:27017/attendance_system";

const createTestUser = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    // Check if admin exists
    const existingAdmin = await User.findOne({ role: "admin" });
    
    if (existingAdmin) {
      console.log("Admin already exists:", existingAdmin.email);
    } else {
      // Create admin user
      const hashedPassword = await bcrypt.hash("admin123", 10);
      const admin = await User.create({
        name: "Admin",
        email: "admin@school.com",
        password: hashedPassword,
        role: "admin"
      });
      console.log("Admin created successfully:", admin);
    }

    // Also create a test teacher
    const existingTeacher = await User.findOne({ email: "teacher@school.com" });
    
    if (existingTeacher) {
      console.log("Teacher already exists:", existingTeacher.email);
    } else {
      const hashedPasswordTeacher = await bcrypt.hash("teacher123", 10);
      const teacher = await User.create({
        name: "John Teacher",
        email: "teacher@school.com",
        password: hashedPasswordTeacher,
        role: "teacher",
        subjects: ["Mathematics", "Physics"],
        assignedClass: "Class 10-A"
      });
      console.log("Teacher created successfully:", teacher);
    }

    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

createTestUser();

