import React, { useState, useCallback, createContext } from "react";

export const AuthContext = createContext({
  currentUser: null,
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
  signup: () => {},
  showToast: () => {},
  hideToast: () => {},
  toast: { show: false, message: "", variant: "" },
});

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "info",
  });

  const showToast = useCallback((message, variant = "info") => {
    setToast({ show: true, message, variant });
    setTimeout(() => setToast({ show: false, message: "", variant: "info" }), 3000);
  }, []);

  const hideToast = useCallback(() => {
    setToast({ show: false, message: "", variant: "info" });
  }, []);

  const login = useCallback((email, password) => {
    // Mock login
    const user = {
      id: `user_${String(Date.now()).slice(-6)}`,
      email,
      name: email.split("@")[0],
      role: "Admin",
      status: "Active",
    };
    setCurrentUser(user);
    setIsAuthenticated(true);
    showToast("Login successful", "success");
    return user;
  }, [showToast]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    showToast("Logged out successfully", "info");
  }, [showToast]);

  const signup = useCallback((email, password, name) => {
    const user = {
      id: `user_${String(Date.now()).slice(-6)}`,
      email,
      name,
      role: "Employee",
      status: "Active",
    };
    setCurrentUser(user);
    setIsAuthenticated(true);
    showToast("Signup successful", "success");
    return user;
  }, [showToast]);

  const value = {
    currentUser,
    isAuthenticated,
    login,
    logout,
    signup,
    showToast,
    hideToast,
    toast,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
