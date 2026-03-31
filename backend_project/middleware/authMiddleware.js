const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token)
    return res.status(401).json({ message: "Access Denied" });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || "default_secret_key_12345");
    console.log("JWT Verified:", verified);
    req.user = verified;
    console.log("req.user:", req.user);
    next();
  } catch (error) {
    console.log("JWT Error:", error.message);
    res.status(400).json({ message: "Invalid Token" });
  }
};
