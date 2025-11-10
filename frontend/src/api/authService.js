// src/api/authService.js
const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";

// 🔹 Regular Login (name + email)
export async function loginUser(name, email) {
  const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  });

  if (!res.ok) throw new Error("Login failed");
  return await res.json();
}

// 🔹 Anonymous Login (skip)
export async function createAnonymousUser() {
  const res = await fetch(`${BACKEND_URL}/api/auth/anonymous`, {
    method: "POST",
  });

  if (!res.ok) throw new Error("Anonymous login failed");
  return await res.json();
}
