module.exports = (roles) => {
  // Convert single role to array for consistent handling
  const roleArray = Array.isArray(roles) ? roles : [roles];
  
  return (req, res, next) => {
    console.log("Role check - User role:", req.user?.role, "Required roles:", roleArray);
    
    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated" });
    }
    
    if (!roleArray.includes(req.user.role)) {
      console.log("Role check failed - access denied");
      return res.status(403).json({ message: "Access Forbidden - Insufficient permissions" });
    }
    
    console.log("Role check passed - access granted");
    next();
  };
};
