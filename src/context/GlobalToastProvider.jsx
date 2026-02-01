import React, { useState, useEffect, useCallback } from "react";
import ToastNotification from "../components/notification/ToastNotification";

export default function GlobalToastProvider({ children }) {
  const [toast, setToast] = useState({ show: false, message: "", variant: "primary" });

  const onToastEvent = useCallback((e) => {
    const { message, variant } = e.detail || {};
    setToast({ show: true, message: message || "", variant: variant || "primary" });
    // auto-hide after 3s
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 3000);
  }, []);

  useEffect(() => {
    window.addEventListener("app-toast", onToastEvent);
    return () => window.removeEventListener("app-toast", onToastEvent);
  }, [onToastEvent]);

  const hide = () => setToast((t) => ({ ...t, show: false }));

  return (
    <>
      {children}
      <ToastNotification show={toast.show} onClose={hide} message={toast.message} variant={toast.variant} />
    </>
  );
}
