// src/services/auth.js
// Frontend talks to backend Express server.
// Use VITE_API_BASE when provided; otherwise default to local backend on port 5000.
const BASE = "http://localhost:5000/api";
// Log the base URL for debugging
console.log("API Base URL:", BASE);

async function handleResponse(res) {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    // return error shape consistent with backend
    return { error: json.error || json.message || `HTTP ${res.status}` };
  }
  return json;
}

export async function signup(name, email, password) {
  const res = await fetch(`${BASE}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  return handleResponse(res);
}

export async function login(email, password) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await handleResponse(res);
  if (data && data.token) localStorage.setItem("token", data.token);
  return data;
}

export async function getProfile() {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/profile`, {
    headers: {
      'Authorization': token ? `Bearer ${token}` : '',
    },
    credentials: 'include' // Add this line
  });
  return handleResponse(res);
}

export async function updateProfile(updates) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      'Authorization': token ? `Bearer ${token}` : '',
    },
    credentials: 'include', // Add this line
    body: JSON.stringify(updates),
  });
  return handleResponse(res);
}