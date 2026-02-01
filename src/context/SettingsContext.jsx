import React, { createContext, useState, useEffect } from "react";

export const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    theme: localStorage.getItem("theme") || "Light",
    language: localStorage.getItem("language") || "English",
    currency: localStorage.getItem("currency") || "INR",
    dateFormat: localStorage.getItem("dateFormat") || "DD/MM/YYYY",
    timezone: localStorage.getItem("timezone") || "Asia/Kolkata",
  });

  // Apply theme whenever it changes
  useEffect(() => {
    if (settings.theme === "Dark") {
      document.body.style.backgroundColor = "#1a1a1a";
      document.body.style.color = "#ffffff";
      document.body.classList.add("dark-theme");
      document.documentElement.setAttribute("data-bs-theme", "dark");
    } else {
      document.body.style.backgroundColor = "#ffffff";
      document.body.style.color = "#000000";
      document.body.classList.remove("dark-theme");
      document.documentElement.setAttribute("data-bs-theme", "light");
    }
    localStorage.setItem("theme", settings.theme);
  }, [settings.theme]);

  // Save language setting
  useEffect(() => {
    localStorage.setItem("language", settings.language);
  }, [settings.language]);

  const updateSettings = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateAllSettings = (newSettings) => {
    setSettings(newSettings);
    Object.keys(newSettings).forEach((key) => {
      localStorage.setItem(key, newSettings[key]);
    });
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, updateAllSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};
