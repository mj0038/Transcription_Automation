import { useState, useEffect } from "react";

export default function useAlert(timeout = 2500) {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);

  const showAlert = (msg) => {
    setMessage(msg);
    setVisible(true);
    setTimeout(() => setVisible(false), timeout);
  };

  // Dismiss alert with ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setVisible(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return { message, visible, showAlert, closeAlert: () => setVisible(false) };
}
