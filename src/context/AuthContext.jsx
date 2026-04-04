import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);
const API = "https://stockwise-backend-1-b3lr.onrender.com/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("stockwise_session") || "null");
    } catch { return null; }
  });

  const signup = async (name, email, password, role) => {
    try {
      const initials = name.trim().split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
      const res  = await fetch(`${API}/users/signup`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role, initials }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error };
      localStorage.setItem("stockwise_session", JSON.stringify(data));
      setUser(data);
      return { success: true };
    } catch (err) {
      return { success: false, error: "Cannot connect to server. Make sure backend is running." };
    }
  };

  const login = async (email, password) => {
    try {
      const res  = await fetch(`${API}/users/login`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error };
      localStorage.setItem("stockwise_session", JSON.stringify(data));
      setUser(data);
      return { success: true };
    } catch (err) {
      return { success: false, error: "Cannot connect to server. Make sure backend is running." };
    }
  };

  const logout = () => {
    localStorage.removeItem("stockwise_session");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
