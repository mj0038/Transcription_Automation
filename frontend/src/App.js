// src/App.js
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage/LoginPage";
import Transcription from "./pages/Transcription/Transcription";
import usePageTitle from "./hooks/usePageTitle";

/**
 * VerboSphere App — Root Router
 * Handles:
 *  - Routing between Login and Transcription pages
 *  - Persistent user session (localStorage)
 *  - Page title updates
 */
export default function App() {
  const [user, setUser] = useState(null);
  usePageTitle("VerboSphere");

  // Load user from localStorage (persistent login)
  useEffect(() => {
    const storedUserId = localStorage.getItem("user_id");
    const storedName = localStorage.getItem("user_name");
    const storedEmail = localStorage.getItem("user_email");

    if (storedUserId) {
      setUser({
        user_id: storedUserId,
        name: storedName || "Guest",
        email: storedEmail || "",
      });
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        {/* 🔹 LOGIN PAGE */}
        <Route path="/login" element={<LoginPage onLogin={setUser} />} />

        {/* 🔹 MAIN TRANSCRIPTION PAGE (Protected Route) */}
        <Route
          path="/"
          element={
            user ? (
              <Transcription user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* 🔹 Catch-all redirect */}
        <Route path="*" element={<Navigate to={user ? "/" : "/login"} replace />} />
      </Routes>
    </Router>
  );
}
