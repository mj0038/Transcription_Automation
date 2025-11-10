// src/pages/LoginPage/LoginPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css";
import { loginUser, createAnonymousUser } from "../../api/authService";

/**
 * VerboSphere Login Page
 * - Allows login with name + email OR skip (guest mode)
 * - On success → saves user/session data → redirects to main transcription page
 */
export default function LoginPage({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 🔹 Handle full login (with name/email)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return alert("Please enter your name.");
    setLoading(true);

    try {
      const user = await loginUser(name, email);

      // ✅ Store user + session info
      localStorage.setItem("user_id", user.user_id);
      localStorage.setItem("user_name", user.name);
      localStorage.setItem("user_email", user.email);
      localStorage.setItem("session_id", user.session_id);

      onLogin(user); // update state in App.js
      navigate("/"); // redirect instantly
    } catch (err) {
      alert("Login failed: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Handle anonymous skip
  const handleSkip = async () => {
    setLoading(true);
    try {
      const user = await createAnonymousUser();

      // ✅ Store guest info
      localStorage.setItem("user_id", user.user_id);
      localStorage.setItem("user_name", user.name);
      localStorage.setItem("user_email", user.email);
      localStorage.setItem("session_id", user.session_id);

      onLogin(user);
      navigate("/");
    } catch (err) {
      alert("Error creating guest user: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <h1>🎧 VerboSphere</h1>
      <form className="login-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email (optional)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="login-btn" disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <button onClick={handleSkip} className="skip-btn" disabled={loading}>
        {loading ? "Creating guest..." : "Skip for now →"}
      </button>
    </div>
  );
}
