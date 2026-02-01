import React, { createContext, useCallback, useEffect, useState } from "react";

export const NotificationContext = createContext({});

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState(() => {
    try {
      const raw = localStorage.getItem("notifications");
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Failed to parse notifications from localStorage", e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("notifications", JSON.stringify(notifications));
    } catch (e) {
      console.error("Failed to save notifications", e);
    }
  }, [notifications]);

  const addNotification = useCallback((payload) => {
    const n = {
      id: `notif_${Date.now()}`,
      title: payload.title || "Notification",
      body: payload.body || "",
      time: new Date().toISOString(),
      type: payload.type || "primary",
      read: false,
      meta: payload.meta || null,
    };
    setNotifications((prev) => [n, ...prev]);
    return n;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((prev) => prev.map((p) => (p.id === id ? { ...p, read: true } : p)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((p) => ({ ...p, read: true })));
  }, []);

  // Listen for global dispatches from other contexts/pages
  useEffect(() => {
    const handler = (e) => {
      const payload = e.detail;
      if (!payload) return;
      addNotification(payload);
    };
    window.addEventListener("app:addNotification", handler);
    return () => window.removeEventListener("app:addNotification", handler);
  }, [addNotification]);

  const value = {
    notifications,
    addNotification,
    removeNotification,
    markRead,
    markAllRead,
  };

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
};

export default NotificationProvider;
