const express = require("express");
const router = express.Router();
const { register, login, adminStatus } = require("../controllers/authController");

router.get("/admin-status", adminStatus);
router.post("/register", register);
router.post("/login", login);

module.exports = router;
