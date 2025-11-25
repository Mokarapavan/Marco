import { useMemo, useState } from "react";

export default function CreateAccount({ onBack }) {
  const [lightOn, setLightOn] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [terms, setTerms] = useState(false);
  const [err, setErr] = useState("");

  const [openSuccess, setOpenSuccess] = useState(false);
  const [confetti, setConfetti] = useState([]);

  const s = useMemo(() => styles(lightOn), [lightOn]);

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  const phoneValid = /^\d{10}$/.test(phone.trim()); // simple 10-digit check

  const rules = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /\d/.test(pw),
    match: pw.length > 0 && pw === confirm,
  };

  const allGood =
    name.trim().length >= 2 &&
    isEmail(email) &&
    phoneValid &&
    country.trim().length >= 2 &&
    rules.length &&
    rules.upper &&
    rules.lower &&
    rules.number &&
    rules.match &&
    terms;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    if (!name.trim()) return setErr("Enter your full name.");
    if (!isEmail(email)) return setErr("Enter a valid email address.");
    if (!phoneValid) return setErr("Enter a valid 10-digit phone number.");
    if (!country.trim()) return setErr("Enter your country.");
    if (!rules.length || !rules.upper || !rules.lower || !rules.number)
      return setErr(
        "Password must be 8+ chars with uppercase, lowercase, and a number."
      );
    if (!rules.match) return setErr("Passwords do not match.");
    if (!terms) return setErr("Please accept the Terms of Service.");

    try {
      // 🔥 Call backend API to save in MongoDB
      const res = await fetch("http://localhost:5000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password: pw,
          phone,
          country,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return setErr(data.message || "Signup failed. Please try again.");
      }

      // success popup with confetti
      const pieces = 60;
      const palette = ["#8b5cf6", "#22d3ee", "#14b8a6", "#f59e0b", "#ef4444"];
      const made = Array.from({ length: pieces }).map((_, i) => {
        const angle = (i / pieces) * Math.PI * 2;
        const dist = 60 + Math.random() * 80;
        return {
          id: `${Date.now()}-${i}-${Math.random()}`,
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist,
          rot: Math.random() * 360,
          size: 6 + Math.random() * 6,
          clr: palette[i % palette.length],
          delay: Math.random() * 0.05,
        };
      });
      setConfetti(made);
      setOpenSuccess(true);
      setTimeout(() => setOpenSuccess(false), 2200);

      // clear form (optional)
      setPw("");
      setConfirm("");
      setPhone("");
      setCountry("");
      setTerms(false);
    } catch (error) {
      console.error("Signup error:", error);
      setErr("Server error while creating account.");
    }
  };

  return (
    <div style={s.page} data-on={lightOn ? "true" : "false"}>
      <style>{globalCSS}</style>

      {/* soft gradient blobs */}
      <div style={s.meshA} />
      <div style={s.meshB} />
      <div style={s.meshC} />

      <div style={s.wrap}>
        {/* LEFT hero */}
        <div style={s.heroPane}>
          {lightOn && <div style={s.focusGlow} />}
          <div style={s.heroInner}>
            <div style={s.ring} />
            <div style={s.ring} />
            <div style={s.ring} />
            <div style={s.heroText}>Create your MARCO account</div>
            <button
              type="button"
              onClick={() => setLightOn((v) => !v)}
              style={s.themeBtn}
              title="Toggle theme"
            >
              {lightOn ? "Darken" : "Lighten"}
            </button>
          </div>
        </div>

        {/* RIGHT: form card */}
        <div style={s.card}>
          <div style={s.header}>
            <div style={s.logoRow}>
              <MarcoMonogram lightOn={lightOn} />
              <MarcoWordmark lightOn={lightOn} />
            </div>
            <h3 style={s.h3}>Join the music — free forever.</h3>
          </div>

          <form style={s.form} onSubmit={handleSubmit} noValidate>
            {/* name */}
            <div style={s.formGroup}>
              <input
                className="field"
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={s.input}
              />
            </div>

            {/* email */}
            <div style={s.formGroup}>
              <input
                className="field"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={s.input}
              />
              {!!email && (
                <small
                  style={{
                    ...s.help,
                    color: isEmail(email) ? "#22c55e" : "#fda4af",
                  }}
                >
                  {isEmail(email) ? "Valid email" : "Invalid email format"}
                </small>
              )}
            </div>

            {/* phone */}
            <div style={s.formGroup}>
              <input
                className="field"
                type="tel"
                placeholder="Phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                style={s.input}
              />
              {!!phone && (
                <small
                  style={{
                    ...s.help,
                    color: phoneValid ? "#22c55e" : "#fda4af",
                  }}
                >
                  {phoneValid
                    ? "Valid phone number"
                    : "Enter 10-digit phone number"}
                </small>
              )}
            </div>

            {/* country */}
            <div style={s.formGroup}>
              <input
                className="field"
                type="text"
                placeholder="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
                style={s.input}
              />
            </div>

            {/* password */}
            <div style={s.formGroup}>
              <input
                className="field"
                type="password"
                placeholder="Create password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                required
                style={s.input}
                autoComplete="new-password"
              />
              <div style={s.checklist}>
                <Check ok={rules.length} label="8+ characters" />
                <Check ok={rules.upper} label="Uppercase letter (A-Z)" />
                <Check ok={rules.lower} label="Lowercase letter (a-z)" />
                <Check ok={rules.number} label="Number (0-9)" />
              </div>
            </div>

            {/* confirm password */}
            <div style={s.formGroup}>
              <input
                className="field"
                type="password"
                placeholder="Confirm password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                style={s.input}
                autoComplete="new-password"
              />
              {!!confirm && (
                <small
                  style={{
                    ...s.help,
                    color: rules.match ? "#22c55e" : "#fda4af",
                  }}
                >
                  {rules.match
                    ? "Passwords match"
                    : "Passwords do not match"}
                </small>
              )}
            </div>

            {/* terms */}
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
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                />
                <span style={{ marginLeft: 8 }}>
                  I accept the Terms of Service
                </span>
              </label>
            </div>

            {err && <div style={s.error}>{err}</div>}

            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <button
                type="submit"
                style={{ ...s.submitBtn, opacity: allGood ? 1 : 0.7 }}
                disabled={!allGood}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => onBack && onBack()}
                style={{
                  ...s.submitBtn,
                  background: "linear-gradient(90deg,#334155,#64748b)",
                  color: "#ffffff",
                }}
                title="Back to Login"
              >
                Back to Login
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Success Popup (unchanged) */}
      {openSuccess && (
        <div style={s.successOverlay}>
          <div style={s.successCard}>
            <div style={s.successRing} />
            <div style={s.successIconWrap}>
              <SuccessCheck />
            </div>
            <div style={s.successText}>Account Created</div>
            <div style={s.successSub}>
              Welcome to MARCO, {name || email}!
            </div>
            <button
              onClick={() => setOpenSuccess(false)}
              style={s.successBtn}
            >
              Continue
            </button>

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
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- tiny helpers, logo, styles (same as your code) ---------- */
/* keep your existing Check, SuccessCheck, MarcoMonogram, MarcoWordmark,
   globalCSS, styles functions exactly as you already have them */
