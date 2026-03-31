import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [role, setRole] = useState(localStorage.getItem("role") || null);

  const login = (nextRole) => {
    localStorage.setItem("role", nextRole);
    setRole(nextRole);
  };

  const logout = () => {
    localStorage.removeItem("role");
    setRole(null);
  };

  const value = useMemo(() => ({ role, login, logout }), [role]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
