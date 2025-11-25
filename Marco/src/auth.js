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
    const error =
      json.error || json.message || json.msg || `HTTP ${res.status}`;
    console.error("API error:", error, "raw:", json);
    return { error };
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

  // Store JWT token if present
  if (data && data.token) {
    localStorage.setItem("token", data.token);
  }

  // ⭐ Store name + email so Profile / Payment pages can auto-fill
  if (data && data.user) {
    const user = data.user;

    const userName =
      user.name ||
      user.fullName ||
      user.username ||
      user.displayName ||
      "";

    const userEmail = user.email || email;

    if (userName) {
      localStorage.setItem("marco_name", userName);
    }
    if (userEmail) {
      localStorage.setItem("marco_email", userEmail);
    }

    console.log("login() saved user:", {
      name: localStorage.getItem("marco_name"),
      email: localStorage.getItem("marco_email"),
    });
  }

  return data;
}

export async function getProfile() {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/profile`, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
    credentials: "include",
  });

  const data = await handleResponse(res);

  // ⭐ Also refresh localStorage from profile (in case user updated name/email)
  if (data && data.user) {
    const user = data.user;

    const userName =
      user.name ||
      user.fullName ||
      user.username ||
      user.displayName ||
      "";
    const userEmail = user.email || "";

    if (userName) {
      localStorage.setItem("marco_name", userName);
    }
    if (userEmail) {
      localStorage.setItem("marco_email", userEmail);
    }

    console.log("getProfile() saved user:", {
      name: localStorage.getItem("marco_name"),
      email: localStorage.getItem("marco_email"),
    });
  }

  return data;
}

export async function updateProfile(updates) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
    credentials: "include",
    body: JSON.stringify(updates),
  });

  const data = await handleResponse(res);

  // ⭐ If user changed name/email, keep localStorage in sync
  if (data && data.user) {
    const user = data.user;

    const userName =
      user.name ||
      user.fullName ||
      user.username ||
      user.displayName ||
      "";
    const userEmail = user.email || "";

    if (userName) {
      localStorage.setItem("marco_name", userName);
    }
    if (userEmail) {
      localStorage.setItem("marco_email", userEmail);
    }

    console.log("updateProfile() saved user:", {
      name: localStorage.getItem("marco_name"),
      email: localStorage.getItem("marco_email"),
    });
  }

  return data;
}
