const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: false,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["admin", "teacher", "user" , "student"],
      default: "user",
    },
    className: {
      type: String,
    },
    subjects: [{
      type: String,
    }],
    assignedClass: {
      type: String,
    },
  },
  { timestamps: true }
);

// Hard rule: only one admin document can exist in the collection.
userSchema.index(
  { role: 1 },
  { unique: true, partialFilterExpression: { role: "admin" } }
);

module.exports = mongoose.model("User", userSchema);
