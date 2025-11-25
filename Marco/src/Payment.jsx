// src/Payment.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile } from "./auth.js"; // 👈 NEW: use same profile API as Profile page

/* ---------- Global CSS for logo animation ---------- */
const globalCSS = `
@keyframes logoSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes barPulse {
  0%, 100% { transform: scaleY(.85); opacity: .9; }
  50% { transform: scaleY(1.25); opacity: 1; }
}
`;

export default function Payment() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Your Razorpay Key (NO SPACES)
  const RAZORPAY_KEY_ID = "rzp_test_RjrRUy3ZBp2E5g";

  // Load Razorpay script once
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  // ⭐ Auto-fill name & email from localStorage + backend profile
  useEffect(() => {
    // 1) Try localStorage first
    const savedName = localStorage.getItem("marco_name");
    const savedEmail =
      localStorage.getItem("marco_email") || localStorage.getItem("email");

    if (savedName || savedEmail) {
      setFormData((prev) => ({
        ...prev,
        name: savedName || prev.name,
        email: savedEmail || prev.email,
      }));
    }

    // 2) Then call backend profile to be 100% sure
    (async () => {
      try {
        const res = await getProfile();
        // Expecting { success: true, user: { ... } }
        const user = res?.user || res; // handle both shapes

        if (user) {
          const profileName =
            user.name ||
            user.fullName ||
            user.username ||
            user.displayName ||
            "";
          const profileEmail = user.email || "";

          setFormData((prev) => ({
            ...prev,
            name: profileName || prev.name,
            email: profileEmail || prev.email,
          }));

          // update localStorage as well for other pages
          if (profileName) localStorage.setItem("marco_name", profileName);
          if (profileEmail) localStorage.setItem("marco_email", profileEmail);
        }
      } catch (err) {
        console.error("Failed to fetch profile for payment page:", err);
      }
    })();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePayment = (e) => {
    e.preventDefault();
    setStatus("");

    if (!formData.name || !formData.email || !formData.phone) {
      setStatus("Please fill all fields");
      return;
    }

    if (!window.Razorpay) {
      setStatus("Payment system still loading... Try again in a moment.");
      return;
    }

    setLoading(true);

    const options = {
      key: RAZORPAY_KEY_ID.trim(),
      amount: 5900, // ₹59
      currency: "INR",
      name: "Marco Songs",
      description: "Marco Monthly Subscription — ₹59",
      handler: function (response) {
        setStatus(`Payment successful! ID: ${response.razorpay_payment_id}`);
        setLoading(false);
      },
      prefill: { ...formData },
      theme: { color: "#22d3ee" },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", function (response) {
      const msg =
        response?.error?.description || "Payment failed. Please try again.";
      setStatus(`Payment failed: ${msg}`);
      setLoading(false);
    });

    rzp.open();
  };

  return (
    <>
      {/* Inject keyframes for animated logo */}
      <style>{globalCSS}</style>

      {/* HEADER */}
      <header style={css.header}>
        <div style={css.headerLeft}>
          <MarcoMonogram size={40} />
          <MarcoWordmark />
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div style={css.page}>
        <div style={css.box}>
          <h2 style={css.title}>Unlock Full Music Access</h2>
          <p style={css.subtitle}>HD Audio • No Ads • Unlimited Songs</p>
          <h3 style={css.price}>₹59 / month</h3>

          <form onSubmit={handlePayment} style={css.form}>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              style={css.input}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              style={css.input}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              style={css.input}
              required
            />

            <button type="submit" style={css.payBtn} disabled={loading}>
              {loading ? "Processing..." : "Pay ₹59 Securely"}
            </button>
          </form>

          {status && (
            <p
              style={{
                marginTop: 14,
                fontSize: 14,
                color: status.includes("successful") ? "#22c55e" : "#ef4444",
              }}
            >
              {status}
            </p>
          )}

          <button onClick={() => navigate("/home")} style={css.cancelBtn}>
            Cancel & Return Home
          </button>
        </div>
      </div>

      {/* FOOTER */}
      <footer style={css.footer}>
        <p>© 2025 Marco Music — All Rights Reserved</p>
        <small>Secure Payment Powered by Razorpay</small>
      </footer>
    </>
  );
}

/* ---------- Animated MARCO logo components ---------- */
function MarcoMonogram({ size = 44 }) {
  const dim = size;
  const accentA = "#8b5cf6";
  const accentB = "#22d3ee";
  const strokeCol = "rgba(226,232,240,.95)";

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 64 64"
      aria-label="Marco logo"
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id="mgrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accentA} />
          <stop offset="100%" stopColor={accentB} />
        </linearGradient>
      </defs>

      <circle
        cx="32"
        cy="32"
        r="28"
        fill="none"
        stroke={strokeCol}
        strokeWidth="1.5"
        opacity="0.98"
      />

      <ellipse
        cx="32"
        cy="32"
        rx="28"
        ry="10"
        fill="none"
        stroke="url(#mgrad)"
        strokeWidth="2"
        opacity="0.95"
        style={{
          transformOrigin: "32px 32px",
          animation: "logoSpin 9s linear infinite",
        }}
      />
      <ellipse
        cx="32"
        cy="32"
        rx="28"
        ry="10"
        fill="none"
        stroke="url(#mgrad)"
        strokeWidth="2"
        opacity="0.5"
        style={{
          transformOrigin: "32px 32px",
          transform: "rotate(90deg)",
          animation: "logoSpin 12s linear infinite reverse",
        }}
      />

      {[
        { x: 18, h: 16, d: 0 },
        { x: 24, h: 26, d: 0.12 },
        { x: 32, h: 34, d: 0.22 },
        { x: 40, h: 26, d: 0.12 },
        { x: 46, h: 16, d: 0 },
      ].map((b, i) => (
        <rect
          key={i}
          x={b.x}
          y={32 - b.h / 2}
          width="4"
          height={b.h}
          rx="2"
          fill="url(#mgrad)"
          style={{
            transformOrigin: `${b.x + 2}px 32px`,
            animation: `barPulse 1.6s ease-in-out ${b.d}s infinite`,
          }}
        />
      ))}
    </svg>
  );
}

function MarcoWordmark() {
  return (
    <svg
      viewBox="0 0 300 60"
      width="170"
      height="30"
      aria-label="MARCO wordmark"
    >
      <defs>
        <linearGradient id="wmgrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <text
        x="0"
        y="40"
        fontFamily="Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
        fontWeight="800"
        fontSize="32"
        letterSpacing="2"
        fill="#e5e7eb"
      >
        MARCO
      </text>
      <rect
        x="0"
        y="46"
        width="140"
        height="3"
        fill="url(#wmgrad)"
        rx="1.5"
      />
    </svg>
  );
}

/* ----------- MARCO-style layout + background CSS ----------- */
const css = {
  header: {
    width: "100%",
    padding: "14px 26px",
    background: "rgba(3,7,18,0.9)",
    backdropFilter: "blur(10px)",
    color: "#e5e7eb",
    display: "flex",
    alignItems: "center",
    borderBottom: "1px solid rgba(148,163,184,0.28)",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },

  page: {
    minHeight: "80vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background:
      "linear-gradient(180deg,#030712 0%,#020617 35%,#020617 100%)",
    backgroundImage:
      "radial-gradient(circle at 20% 25%, rgba(139,92,246,.22), transparent 60%), radial-gradient(circle at 80% 75%, rgba(34,211,238,.22), transparent 60%)",
    padding: 20,
    fontFamily:
      "Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
  },

  box: {
    width: 390,
    background: "rgba(15,23,42,0.92)",
    borderRadius: 18,
    backdropFilter: "blur(16px)",
    border: "1px solid rgba(148,163,184,0.45)",
    padding: 30,
    textAlign: "center",
    boxShadow: "0 30px 80px rgba(0,0,0,0.65)",
  },

  title: {
    fontSize: 24,
    fontWeight: 800,
    margin: 0,
    background: "linear-gradient(90deg,#8b5cf6,#22d3ee)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
    marginBottom: 14,
    color: "#cbd5e1",
  },
  price: {
    fontSize: 30,
    fontWeight: 700,
    color: "#22d3ee",
    marginBottom: 24,
  },

  form: { display: "flex", flexDirection: "column", gap: 12 },
  input: {
    padding: "13px 14px",
    borderRadius: 10,
    border: "1.4px solid rgba(148,163,184,0.7)",
    background: "rgba(15,23,42,0.9)",
    color: "#f9fafb",
    fontSize: 14,
    outline: "none",
  },

  payBtn: {
    marginTop: 4,
    padding: "13px",
    fontSize: 15,
    fontWeight: 700,
    borderRadius: 10,
    background: "linear-gradient(90deg,#8b5cf6,#22d3ee)",
    border: "none",
    color: "#020617",
    cursor: "pointer",
    boxShadow: "0 12px 30px rgba(34,211,238,.32)",
  },

  cancelBtn: {
    marginTop: 16,
    padding: "10px",
    borderRadius: 10,
    background: "rgba(15,23,42,0.9)",
    border: "1px solid rgba(148,163,184,0.7)",
    color: "#e5e7eb",
    cursor: "pointer",
    fontSize: 14,
  },

  footer: {
    textAlign: "center",
    background: "#020617",
    color: "#9ca3af",
    padding: 18,
    fontSize: 13,
    borderTop: "1px solid rgba(148,163,184,0.35)",
    fontFamily:
      "Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
  },
};
