const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if an admin already exists
    if (role === "admin") {
      const adminExists = await User.findOne({ role: "admin" });
      if (adminExists) {
        return res.status(400).json({ message: "Admin already exists. Only one admin is allowed." });
      }
    }

    // Only check for existing user if email is provided
    if (email) {
      const userExists = await User.findOne({ email });
      if (userExists)
        return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let userData = {
      name,
      email: email || undefined,
      password: hashedPassword,
      role,
    };

    // Handle teacher-specific fields
    if (role === "teacher") {
      const { subject, className, teachingClass } = req.body;
      userData.subjects = subject ? [subject] : [];
      userData.assignedClass = className || teachingClass || "";
    }

    const user = await User.create(userData);

    res.status(201).json({ 
      message: "User registered successfully",
      user: { ...user.toObject(), password: undefined }
    });

  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.role) {
      return res.status(400).json({ message: "Admin already exists. Only one admin is allowed." });
    }
    res.status(500).json({ message: error.message });
  }
};

// Admin availability status
exports.adminStatus = async (req, res) => {
  try {
    const adminExists = await User.exists({ role: "admin" });
    res.json({ adminExists: Boolean(adminExists) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "default_secret_key_12345",
      { expiresIn: "1d" }
    );

    res.json({ token, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
