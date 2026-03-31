const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Get All Users (Admin Only)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Teachers (Admin Only)
exports.getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: "teacher" }).select("-password");
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Teacher
exports.getTeacher = async (req, res) => {
  try {
    const teacher = await User.findOne({ _id: req.params.id, role: "teacher" }).select("-password");
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }
    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Teacher (Admin Only)
exports.createTeacher = async (req, res) => {
  try {
    const { name, email, password, subjects, assignedClass } = req.body;

    // Check if teacher already exists
    const teacherExists = await User.findOne({ email });
    if (teacherExists) {
      return res.status(400).json({ message: "Teacher with this email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "teacher",
      subjects: subjects || [],
      assignedClass: assignedClass || ""
    });

    res.status(201).json({ 
      message: "Teacher created successfully", 
      teacher: { ...teacher.toObject(), password: undefined } 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Teacher (Admin Only)
exports.updateTeacher = async (req, res) => {
  try {
    const { name, email, subjects, assignedClass } = req.body;
    
    const teacher = await User.findOneAndUpdate(
      { _id: req.params.id, role: "teacher" },
      { name, email, subjects, assignedClass },
      { new: true }
    ).select("-password");

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.json({ message: "Teacher updated successfully", teacher });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Teacher (Admin Only)
exports.deleteTeacher = async (req, res) => {
  try {
    const teacher = await User.findOneAndDelete({ _id: req.params.id, role: "teacher" });
    
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.json({ message: "Teacher deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Assign Class/Subject to Teacher (Admin Only)
exports.assignClassSubject = async (req, res) => {
  try {
    const { subjects, assignedClass } = req.body;
    
    const teacher = await User.findOneAndUpdate(
      { _id: req.params.id, role: "teacher" },
      { subjects, assignedClass },
      { new: true }
    ).select("-password");

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.json({ message: "Class/Subject assigned successfully", teacher });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Students (Teacher & Admin)
exports.getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("-password");
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Public Teachers List (Home Page)
exports.getPublicTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: "teacher" })
      .select("name email className createdAt")
      .sort({ createdAt: -1 });
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete User
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Student (Teacher Only)
exports.createStudent = async (req, res) => {
  try {
    const { name, email, className } = req.body;

    // Check if student already exists
    const studentExists = await User.findOne({ email });
    if (studentExists) {
      return res.status(400).json({ message: "Student with this email already exists" });
    }

    // Create student with default password (can be changed later)
    const defaultPassword = "student123";
    const bcrypt = require("bcryptjs");
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    const student = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "student",
      className
    });

    res.status(201).json({ message: "Student created successfully", student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
