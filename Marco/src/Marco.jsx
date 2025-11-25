import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { login, signup, getProfile } from "./auth.js";

// --- TOASTIFY IMPORTS ---
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/**
 * Marco.jsx — MARCO login + forgot + signup
 * Uses React Toastify for success/error, confetti for visuals
 */

export default function Marco() {
  const navigate = useNavigate();
  const [lightOn, setLightOn] = useState(true);

  // ---------- Login state ----------
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ---------- View switches ----------
  const [notes, setNotes] = useState([]);
  const [showForgot, setShowForgot] = useState(false);
  const [showSignup, setShowSignup] = useState(false);

  // ---------- Forgot password ----------
  const [fpEmail, setFpEmail] = useState("");

  // ---------- Signup state ----------
  const [suName, setSuName] = useState("");
  const [suEmail, setSuEmail] = useState("");
  const [suPassword, setSuPassword] = useState("");
  const [suConfirm, setSuConfirm] = useState("");
  const [suTerms, setSuTerms] = useState(false);

  // ---------- Confetti State ----------
  const [confetti, setConfetti] = useState([]);

  const s = useMemo(() => styles(lightOn), [lightOn]);

  // Floating notes when toggling headphones
  const spawnNotes = (count = 10) => {
    const symbols = ["♫", "♪", "♬"];
    const created = Array.from({ length: count }).map((_, i) => {
      const id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;
      return {
        id,
        sym: symbols[i % symbols.length],
        left: 28 + Math.random() * 44,
        bottom: 10 + Math.random() * 12,
        delay: Math.random() * 0.25,
        duration: 1.6 + Math.random() * 0.9,
        drift: -24 + Math.random() * 48,
        scale: 0.9 + Math.random() * 0.7,
      };
    });
    setNotes((n) => [...n, ...created]);
    const maxMs =
      Math.max(...created.map((n) => (n.duration + n.delay) * 1000)) + 120;
    setTimeout(
      () =>
        setNotes((n) =>
          n.filter((x) => !created.find((c) => c.id === x.id))
        ),
      maxMs
    );
  };

  const toggleLight = () => {
    setLightOn((v) => !v);
    spawnNotes(12);
  };

  // Validation helpers
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  const loginRules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
  };
  const loginAllGood =
    isEmail(email) &&
    loginRules.length &&
    loginRules.upper &&
    loginRules.lower &&
    loginRules.number;

  // Helper: Trigger Confetti Visuals
  const triggerConfetti = () => {
    const pieces = 60;
    const palette = ["#8b5cf6", "#22d3ee", "#14b8a6", "#f59e0b", "#ef4444"];
    const made = Array.from({ length: pieces }).map((_, i) => {
      const id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;
      const angle = (i / pieces) * Math.PI * 2;
      const dist = 60 + Math.random() * 80;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const rot = Math.random() * 360;
      const size = 6 + Math.random() * 6;
      const clr = palette[i % palette.length];
      const confettiDelay = Math.random() * 0.05;
      return { id, tx, ty, rot, size, clr, delay: confettiDelay };
    });
    setConfetti(made);
    setTimeout(() => setConfetti([]), 2000);
  };

  /* ---------- LOGIN SUBMIT (backend + full-name toast) ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validation
    if (!isEmail(email)) {
      toast.error("Please enter a valid email address.", { theme: "colored" });
      return;
    }

    if (
      !loginRules.length ||
      !loginRules.upper ||
      !loginRules.lower ||
      !loginRules.number
    ) {
      toast.error(
        "Password must be 8+ chars (Uppercase, Lowercase, Number).",
        { theme: "colored" }
      );
      return;
    }

    try {
      // 1) Call backend login
      const result = await login(email, password);
      console.log("Login result:", result);

      if (!result || result.error) {
        const msg =
          result?.error || result?.message || "Wrong email or password.";
        toast.error(msg, { theme: "colored" });
        return;
      }

      // 2) Try get full name from login response first
      let fullName = "";
      let profileEmail = email;
      const userFromLogin = result.user || {};

      if (userFromLogin) {
        fullName =
          userFromLogin.name ||
          userFromLogin.fullName ||
          userFromLogin.username ||
          userFromLogin.displayName ||
          "";
        profileEmail = userFromLogin.email || profileEmail;
      }

      // 3) Fetch profile to be extra sure we have the latest name/email
      try {
        const profileRes = await getProfile();
        console.log("Profile after login:", profileRes);
        const user = profileRes?.user || profileRes;
        if (user) {
          fullName =
            user.name ||
            user.fullName ||
            user.username ||
            user.displayName ||
            fullName;
          profileEmail = user.email || profileEmail;
        }
      } catch (err) {
        console.warn("getProfile failed, using login data only:", err);
      }

      // 4) Fallback if backend has no name yet
      if (!fullName) {
        fullName =
          localStorage.getItem("marco_name") ||
          email.split("@")[0] ||
          "User";
      }

      // 5) Store for other pages (Payment, Profile, etc.)
      localStorage.setItem("marco_name", fullName);
      localStorage.setItem("marco_email", profileEmail);
      localStorage.setItem("marco_username", profileEmail);

      // 6) Success visuals + Toast with FULL NAME
      triggerConfetti();

      toast.success(`Welcome back, ${fullName}!`, {
        theme: "colored",
        autoClose: 2000,
        onClose: () => navigate("/home", { replace: true }),
      });
    } catch (error) {
      console.error("Login error caught:", error);
      toast.error("Login failed due to unexpected error.", {
        theme: "colored",
      });
    }
  };

  /* ---------- Forgot submit ---------- */
  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!isEmail(fpEmail)) {
      toast.error("Please enter a valid email address.", { theme: "colored" });
      return;
    }
    toast.success(`Reset link sent to ${fpEmail}. Check your inbox.`, {
      theme: "colored",
    });
  };

  /* ---------- Signup validations ---------- */
  const suRules = {
    length: suPassword.length >= 8,
    upper: /[A-Z]/.test(suPassword),
    lower: /[a-z]/.test(suPassword),
    number: /\d/.test(suPassword),
    match: suPassword.length > 0 && suPassword === suConfirm,
  };
  const signupAllGood =
    suName.trim().length >= 2 &&
    isEmail(suEmail) &&
    suRules.length &&
    suRules.upper &&
    suRules.lower &&
    suRules.number &&
    suRules.match &&
    suTerms;

  /* ---------- Signup submit ---------- */
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (!suName.trim())
      return toast.error("Enter your full name.", { theme: "colored" });
    if (!isEmail(suEmail))
      return toast.error("Enter a valid email address.", { theme: "colored" });

    if (!suRules.length || !suRules.upper || !suRules.lower || !suRules.number) {
      return toast.error("Password too weak. Check requirements.", {
        theme: "colored",
      });
    }
    if (!suRules.match)
      return toast.error("Passwords do not match.", { theme: "colored" });
    if (!suTerms)
      return toast.error("Please accept the Terms of Service.", {
        theme: "colored",
      });

    try {
      const result = await signup(suName, suEmail, suPassword);

      if (result.error) {
        toast.error(result.error, { theme: "colored" });
        setSuPassword("");
        setSuConfirm("");
      } else {
        // Signup successful
        triggerConfetti();
        toast.success("Account Created Successfully!", { theme: "colored" });

        // Switch to login view
        setShowSignup(false);
        setEmail(suEmail);
        setPassword("");

        // Clear signup form
        setSuName("");
        setSuEmail("");
        setSuPassword("");
        setSuConfirm("");
        setSuTerms(false);
      }
    } catch (error) {
      console.error("Signup exception caught:", error);
      toast.error("Signup failed. Please try again.", { theme: "colored" });
    }
  };

  return (
    <div style={s.page} data-on={lightOn ? "true" : "false"}>
      <style>{globalCSS}</style>
      {/* background blobs */}
      <div style={s.meshA} />
      <div style={s.meshB} />
      <div style={s.meshC} />

      <div style={s.wrap}>
        {/* LEFT: hero */}
        <div style={s.heroPane}>
          {lightOn && <div style={s.focusGlow} />}

          <div style={s.notesLayer} aria-hidden="true">
            {notes.map((n) => (
              <span
                key={n.id}
                style={{
                  ...s.note,
                  left: `${n.left}%`,
                  bottom: `${n.bottom}%`,
                  animationDelay: `${n.delay}s`,
                  animationDuration: `${n.duration}s`,
                  transform: `translateX(0) scale(${n.scale})`,
                  ["--drift"]: `${n.drift}px`,
                }}
              >
                {n.sym}
              </span>
            ))}
          </div>

          <div style={s.headphonesWrap}>
            <HeadphonesSVG on={lightOn} onToggle={toggleLight} />
            {lightOn && (
              <>
                <div style={{ ...s.pulse, animationDelay: "0s" }} />
                <div style={{ ...s.pulse, animationDelay: ".6s" }} />
              </>
            )}
            <div style={s.hint}>
              {lightOn ? "Tap to turn OFF" : "Tap to turn ON"}
            </div>
          </div>

          {/* ambient dots */}
          <div style={s.particleLayer} aria-hidden="true">
            {Array.from({ length: 26 }).map((_, i) => (
              <span
                key={i}
                style={{
                  ...s.dot,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 6}s`,
                }}
              />
            ))}
          </div>
        </div>

        {/* RIGHT: card */}
        <div style={s.card}>
          <div style={s.header}>
            <div style={s.logoRow}>
              <MarcoMonogram lightOn={lightOn} />
              <MarcoWordmark lightOn={lightOn} />
            </div>
            <h2 style={s.h3}>All languages. One place.</h2>
          </div>

          {/* --------- VIEW SWITCHES --------- */}
          {!showForgot && !showSignup && (
            // ===== Login =====
            <form style={s.form} onSubmit={handleSubmit} noValidate>
              <div style={s.formGroup}>
                <input
                  className="field"
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  required
                  style={s.input}
                />
              </div>

              <div style={s.formGroup}>
                <input
                  className="field"
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  style={s.input}
                  autoComplete="current-password"
                />
                <div style={s.checklist}>
                  <CheckItem ok={loginRules.length} label="8+ characters" />
                  <CheckItem
                    ok={loginRules.upper}
                    label="Uppercase letter"
                  />
                  <CheckItem
                    ok={loginRules.lower}
                    label="Lowercase letter"
                  />
                  <CheckItem ok={loginRules.number} label="Number" />
                </div>
              </div>

              <div style={s.options}>
                <label style={s.remember}>
                  <input type="checkbox" />
                  <span style={{ marginLeft: 8 }}>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setShowForgot(true);
                    setShowSignup(false);
                    setFpEmail(email);
                  }}
                  style={{
                    ...s.link,
                    background: "none",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                  }}
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                style={{ ...s.submitBtn, opacity: loginAllGood ? 1 : 0.7 }}
                disabled={!loginAllGood}
              >
                Sign In
              </button>

              <div
                style={{
                  marginTop: 12,
                  textAlign: "center",
                  fontSize: 14,
                }}
              >
                New here?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setShowSignup(true);
                    setShowForgot(false);
                    setSuEmail(email);
                  }}
                  style={{
                    ...s.link,
                    background: "none",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                  }}
                >
                  Create an account
                </button>
              </div>
            </form>
          )}

          {showForgot && !showSignup && (
            // ===== Forgot Password =====
            <form style={s.form} onSubmit={handleForgotSubmit} noValidate>
              <div style={s.formGroup}>
                <input
                  className="field"
                  type="email"
                  id="fp_email"
                  value={fpEmail}
                  onChange={(e) => setFpEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  required
                  style={s.input}
                />
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button
                  type="submit"
                  style={{ ...s.submitBtn }}
                  disabled={!isEmail(fpEmail)}
                >
                  Send Reset Link
                </button>
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  style={{
                    ...s.submitBtn,
                    background:
                      "linear-gradient(90deg,#334155,#64748b)",
                    color: "#ffffff",
                  }}
                >
                  Back to Login
                </button>
              </div>
            </form>
          )}

          {showSignup && (
            // ===== Create Account =====
            <form style={s.form} onSubmit={handleSignupSubmit} noValidate>
              <div style={s.formGroup}>
                <input
                  className="field"
                  type="text"
                  id="su_name"
                  value={suName}
                  onChange={(e) => setSuName(e.target.value)}
                  placeholder="Full name"
                  required
                  style={s.input}
                />
              </div>

              <div style={s.formGroup}>
                <input
                  className="field"
                  type="email"
                  id="su_email"
                  value={suEmail}
                  onChange={(e) => setSuEmail(e.target.value)}
                  placeholder="Email address"
                  required
                  style={s.input}
                />
              </div>

              <div style={s.formGroup}>
                <input
                  className="field"
                  type="password"
                  id="su_password"
                  value={suPassword}
                  onChange={(e) => setSuPassword(e.target.value)}
                  placeholder="Create password"
                  required
                  style={s.input}
                  autoComplete="new-password"
                />
                <div style={s.checklist}>
                  <CheckItem ok={suRules.length} label="8+ chars" />
                  <CheckItem ok={suRules.upper} label="Upper" />
                  <CheckItem ok={suRules.lower} label="Lower" />
                  <CheckItem ok={suRules.number} label="Number" />
                </div>
              </div>

              <div style={s.formGroup}>
                <input
                  className="field"
                  type="password"
                  id="su_confirm"
                  value={suConfirm}
                  onChange={(e) => setSuConfirm(e.target.value)}
                  placeholder="Confirm password"
                  required
                  style={s.input}
                  autoComplete="new-password"
                />
                {!!suConfirm && (
                  <small
                    style={{
                      ...s.help,
                      color: suRules.match ? "#22c55e" : "#fda4af",
                    }}
                  >
                    {suRules.match
                      ? "Passwords match"
                      : "Passwords do not match"}
                  </small>
                )}
              </div>

              <div
                style={{
                  ...s.options,
                  justifyContent: "flex-start",
                  gap: 10,
                }}
              >
                <label style={s.remember}>
                  <input
                    type="checkbox"
                    checked={suTerms}
                    onChange={(e) => setSuTerms(e.target.checked)}
                  />
                  <span style={{ marginLeft: 8 }}>
                    I accept the Terms of Service
                  </span>
                </label>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button
                  type="submit"
                  style={{
                    ...s.submitBtn,
                    opacity: signupAllGood ? 1 : 0.7,
                  }}
                  disabled={!signupAllGood}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => setShowSignup(false)}
                  style={{
                    ...s.submitBtn,
                    background:
                      "linear-gradient(90deg,#334155,#64748b)",
                    color: "#ffffff",
                  }}
                >
                  Back to Login
                </button>
              </div>
            </form>
          )}

          {/* footer */}
          <div style={s.footer}>
            {(showSignup || showForgot) && (
              <p>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setShowSignup(false);
                    setShowForgot(false);
                  }}
                  style={{
                    ...s.link,
                    background: "none",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                  }}
                >
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Confetti Visuals Layer */}
      {confetti.length > 0 && (
        <div style={s.confettiLayer} aria-hidden="true">
          {confetti.map((c) => (
            <span
              key={c.id}
              style={{
                ...s.confetti,
                width: c.size,
                height: c.size,
                background: c.clr,
                transform: `translate(-50%,-50%) rotate(${c.rot}deg)`,
                animationDelay: `${c.delay}s`,
                ["--tx"]: `${c.tx}px`,
                ["--ty"]: `${c.ty}px`,
              }}
            />
          ))}
        </div>
      )}

      {/* --- TOASTIFY CONTAINER --- */}
      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </div>
  );
}

/* ---------- small UI helpers ---------- */
function CheckItem({ ok, label }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 13,
        color: ok ? "#86efac" : "#fca5a5",
      }}
    >
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 9999,
          background: ok ? "#22c55e" : "transparent",
          border: `1px solid ${ok ? "#22c55e" : "#fda4af"}`,
        }}
      />
      <span>{label}</span>
    </div>
  );
}

/* ---------- Brand: MARCO (monogram + wordmark) ---------- */
function MarcoMonogram({ size = 48 }) {
  const dim = size;
  const accentA = "#8b5cf6";
  const accentB = "#22d3ee";
  const strokeCol = "rgba(226,232,240,.95)";

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 64 64"
      role="img"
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

function MarcoWordmark({ lightOn }) {
  const fill = lightOn ? "#e2e8f0" : "#cbd5e1";
  return (
    <svg
      viewBox="0 0 300 60"
      width="160"
      height="28"
      aria-label="MARCO wordmark"
    >
      <defs>
        <linearGradient id="wmgrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={lightOn ? "#8b5cf6" : "#22d3ee"} />
          <stop offset="100%" stopColor={lightOn ? "#22d3ee" : "#8b5cf6"} />
        </linearGradient>
      </defs>
      <text
        x="0"
        y="40"
        fontFamily="Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
        fontWeight="800"
        fontSize="36"
        letterSpacing="2"
        fill={fill}
      >
        MARCO
      </text>
      <rect
        x="0"
        y="48"
        width="140"
        height="2.5"
        fill="url(#wmgrad)"
        rx="1.25"
      />
    </svg>
  );
}

/* ---------- Headphones hero ---------- */
function HeadphonesSVG({ on, onToggle }) {
  return (
    <svg
      viewBox="0 0 520 360"
      width="100%"
      height="360"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Neon headphones"
      onClick={onToggle}
    >
      <defs>
        <linearGradient id="frame" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={on ? "#8b5cf6" : "#64748b"} />
          <stop offset="100%" stopColor={on ? "#22d3ee" : "#475569"} />
        </linearGradient>
        <radialGradient id="ear" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={on ? "#1f2937" : "#0b1220"} />
          <stop offset="100%" stopColor={on ? "#0b1220" : "#000"} />
        </radialGradient>
        <linearGradient id="gloss" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".35" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="260" cy="300" rx="130" ry="18" fill="#000" opacity=".2" />
      <path
        d="M120,170 C120,80 200,40 260,40 C320,40 400,80 400,170"
        fill="none"
        stroke="url(#frame)"
        strokeWidth="18"
        strokeLinecap="round"
        style={{
          filter: on
            ? "drop-shadow(0 0 14px rgba(139,92,246,.55))"
            : "none",
        }}
      />
      <g>
        <rect
          x="98"
          y="170"
          width="60"
          height="100"
          rx="20"
          fill="url(#ear)"
          stroke="url(#frame)"
          strokeWidth="6"
          style={{
            filter: on
              ? "drop-shadow(0 0 18px rgba(34,211,238,.45))"
              : "none",
          }}
        />
        <rect
          x="98"
          y="170"
          width="60"
          height="40"
          rx="20"
          fill="url(#gloss)"
        />
      </g>
      <g>
        <rect
          x="362"
          y="170"
          width="60"
          height="100"
          rx="20"
          fill="url(#ear)"
          stroke="url(#frame)"
          strokeWidth="6"
          style={{
            filter: on
              ? "drop-shadow(0 0 18px rgba(34,211,238,.45))"
              : "none",
          }}
        />
        <rect
          x="362"
          y="170"
          width="60"
          height="40"
          rx="20"
          fill="url(#gloss)"
        />
      </g>
      <path
        d="M380,245 Q420,250 430,230"
        fill="none"
        stroke={on ? "#22d3ee" : "#475569"}
        strokeWidth="6"
        strokeLinecap="round"
        style={{
          opacity: on ? 1 : 0.5,
          filter: on
            ? "drop-shadow(0 0 10px rgba(34,211,238,.45))"
            : "none",
        }}
      />
      <text x="30" y="44" fontSize="14" fill={on ? "#e5e7f0" : "#94a3b8"}>
        {on ? "Immersive • Tap to Mute Light" : "Tap to Power On"}
      </text>
    </svg>
  );
}

/* ---------- Global CSS ---------- */
const globalCSS = `
@keyframes floatUp { 0%{transform:translateY(0) translateX(0);opacity:0} 10%{opacity:.95} 100%{transform:translateY(-100px) translateX(var(--drift,0));opacity:0} }
@keyframes pulse { 0%{transform:translate(-50%,-50%) scale(1);opacity:.22} 70%{opacity:.04} 100%{transform:translate(-50%,-50%) scale(1.35);opacity:0} }
@keyframes shimmer { 0%{filter:hue-rotate(0deg) saturate(120%)} 50%{filter:hue-rotate(20deg) saturate(160%)} 100%{filter:hue-rotate(0deg) saturate(120%)} }
@keyframes driftSlow { 0%{transform:translateY(0)} 50%{transform:translateY(6px)} 100%{transform:translateY(0)} }
@keyframes logoSpin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
@keyframes barPulse { 0%,100%{transform:scaleY(.85);opacity:.9} 50%{transform:scaleY(1.25);opacity:1} }
@keyframes confettiBurst {
  0%   { transform: translate(-50%,-50%) translate(0,0) rotate(0deg); opacity: 1; }
  80%  { opacity: 1; }
  100% { transform: translate(-50%,-50%) translate(var(--tx),var(--ty)) rotate(540deg); opacity: 0; }
}

/* placeholder color per light state */
[data-on="true"] .field::placeholder { color: #64748b; } 
[data-on="false"] .field::placeholder { color: #cbd5e1; }
`;

/* ---------- Styles ---------- */
function styles(lightOn) {
  return {
    page: {
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      padding: 24,
      background: "linear-gradient(180deg, #030712 0%, #0b1220 100%)",
      color: "#e5e7eb",
      fontFamily:
        "Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
      position: "relative",
      overflow: "hidden",
    },
    // blobs
    meshA: {
      position: "fixed",
      width: 520,
      height: 520,
      borderRadius: "50%",
      background:
        "radial-gradient(closest-side at 60% 40%, rgba(139,92,246,.35), rgba(34,211,238,.18), transparent 70%)",
      filter: "blur(30px)",
      top: -80,
      left: -80,
      animation: "shimmer 18s ease-in-out infinite",
      pointerEvents: "none",
    },
    meshB: {
      position: "fixed",
      width: 580,
      height: 580,
      borderRadius: "50%",
      background:
        "radial-gradient(closest-side at 40% 60%, rgba(34,211,238,.3), rgba(20,184,166,.18), transparent 70%)",
      filter: "blur(34px)",
      bottom: -120,
      right: -100,
      animation: "shimmer 22s ease-in-out infinite",
      pointerEvents: "none",
    },
    meshC: {
      position: "fixed",
      width: 420,
      height: 420,
      borderRadius: "50%",
      background:
        "radial-gradient(closest-side at 50% 50%, rgba(59,130,246,.28), rgba(147,197,253,.12), transparent 70%)",
      filter: "blur(26px)",
      top: "30%",
      left: "55%",
      transform: "translate(-50%,-50%)",
      animation: "shimmer 26s ease-in-out infinite",
      pointerEvents: "none",
    },

    wrap: {
      width: "100%",
      maxWidth: 1180,
      display: "grid",
      gridTemplateColumns: "minmax(420px, 520px) 1fr",
      gap: 28,
      alignItems: "stretch",
    },

    heroPane: {
      position: "relative",
      borderRadius: 22,
      overflow: "hidden",
      background: "linear-gradient(180deg, rgba(2,6,23,.6), rgba(2,6,23,.8))",
      border: "1px solid #1f2937",
      boxShadow: "0 24px 70px rgba(0,0,0,.45)",
      display: "grid",
      placeItems: "center",
      padding: 24,
      isolation: "isolate",
    },
    focusGlow: {
      position: "absolute",
      inset: 10,
      borderRadius: 20,
      boxShadow:
        "inset 0 0 80px rgba(139,92,246,.16), inset 0 0 160px rgba(34,211,238,.12)",
      pointerEvents: "none",
      zIndex: 0,
    },
    notesLayer: {
      position: "absolute",
      inset: 0,
      zIndex: 2,
      pointerEvents: "none",
    },
    note: {
      position: "absolute",
      fontSize: 22,
      textShadow: "0 2px 8px rgba(0,0,0,.35)",
      animationName: "floatUp",
      animationTimingFunction: "ease-out",
      animationFillMode: "forwards",
    },
    headphonesWrap: {
      position: "relative",
      zIndex: 1,
      transform: lightOn
        ? "translateY(0) scale(1)"
        : "translateY(2px) scale(.98)",
      transition: "transform .25s ease",
      filter: lightOn
        ? "drop-shadow(0 30px 40px rgba(34,211,238,.18)) drop-shadow(0 20px 30px rgba(139,92,246,.18))"
        : "drop-shadow(0 18px 28px rgba(15,23,42,.6))",
      animation: lightOn ? "driftSlow 6s ease-in-out infinite" : "none",
    },
    pulse: {
      position: "absolute",
      left: "50%",
      top: "50%",
      width: 240,
      height: 240,
      borderRadius: "50%",
      border: "1.5px solid rgba(34,211,238,.35)",
      boxShadow: "0 0 18px rgba(34,211,238,.25)",
      animation: "pulse 2.6s ease-out infinite",
      pointerEvents: "none",
    },
    hint: {
      textAlign: "center",
      marginTop: 10,
      fontSize: 12,
      color: "#cbd5e1",
      opacity: 0.9,
    },
    particleLayer: {
      position: "absolute",
      inset: 0,
      zIndex: 0,
      pointerEvents: "none",
    },
    dot: {
      position: "absolute",
      width: 2,
      height: 2,
      borderRadius: "50%",
      background: "rgba(203,213,225,.65)",
      animation: "driftSlow 8s ease-in-out infinite",
    },

    // card
    card: {
      background:
        "linear-gradient(180deg, rgba(2,6,23,.55), rgba(2,6,23,.72))",
      border: "1px solid rgba(148,163,184,.2)",
      borderRadius: 22,
      padding: 28,
      maxWidth: 560,
      width: "100%",
      boxShadow: "0 24px 70px rgba(0,0,0,.45)",
      color: "#e5e7eb",
      backdropFilter: "blur(12px)",
    },
    header: { marginBottom: 16 },
    logoRow: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      marginBottom: 8,
    },
    h3: { margin: "6px 0 0 0", fontSize: 14, color: "#cbd5e1" },

    form: { display: "grid", gap: 14 },
    formGroup: {},
    input: {
      width: "100%",
      border: "1.5px solid #334155",
      borderRadius: 14,
      padding: "12px 14px",
      fontSize: 16,
      outline: "none",
      transition: "box-shadow .2s, border-color .2s, opacity .2s",
      color: lightOn ? "#0b1220" : "#ffffff",
      background: lightOn ? "#ffffff" : "rgba(15,23,42,.85)",
    },
    help: { display: "block", marginTop: 6 },

    checklist: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8,
      marginTop: 10,
      background: "rgba(255,255,255,.02)",
      border: "1px solid rgba(148,163,184,.08)",
      padding: 10,
      borderRadius: 10,
    },

    options: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 4,
    },
    remember: {
      display: "flex",
      alignItems: "center",
      fontSize: 14,
      color: "#cbd5e1",
    },
    link: { color: "#93c5fd", textDecoration: "none" },

    submitBtn: {
      width: "100%",
      borderRadius: 14,
      padding: "12px 16px",
      fontWeight: 700,
      letterSpacing: 0.2,
      border: "none",
      cursor: "pointer",
      background: lightOn
        ? "linear-gradient(90deg,#8b5cf6,#22d3ee)"
        : "linear-gradient(90deg,#334155,#64748b)",
      color: lightOn ? "#0b1220" : "#ffffff",
      marginTop: 6,
      boxShadow: lightOn
        ? "0 10px 30px rgba(34,211,238,.25)"
        : "0 8px 24px rgba(51,65,85,.35)",
    },

    footer: { marginTop: 16, fontSize: 14, color: "#cbd5e1" },

    confettiLayer: {
      position: "fixed",
      inset: 0,
      overflow: "visible",
      pointerEvents: "none",
      zIndex: 9999,
    },
    confetti: {
      position: "absolute",
      left: "50%",
      top: "50%",
      borderRadius: 2,
      transformOrigin: "center",
      animation: "confettiBurst .9s ease-out forwards",
    },
  };
}
