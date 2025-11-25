import { useMemo, useState } from "react";

export default function CreateAccount({ onBack }) {
  const [lightOn, setLightOn] = useState(true); // for theme text contrast like your MARCO pages
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [err, setErr] = useState("");

  // success popup
  const [openSuccess, setOpenSuccess] = useState(false);
  const [confetti, setConfetti] = useState([]);

  const s = useMemo(() => styles(lightOn), [lightOn]);

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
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
    rules.length &&
    rules.upper &&
    rules.lower &&
    rules.number &&
    rules.match &&
    terms;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErr("");
    if (!name.trim()) return setErr("Enter your full name.");
    if (!isEmail(email)) return setErr("Enter a valid email address.");
    if (!rules.length || !rules.upper || !rules.lower || !rules.number)
      return setErr("Password must be 8+ chars with uppercase, lowercase, and a number.");
    if (!rules.match) return setErr("Passwords do not match.");
    if (!terms) return setErr("Please accept the Terms of Service.");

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
  };

  return (
    <div style={s.page} data-on={lightOn ? "true" : "false"}>
      <style>{globalCSS}</style>

      {/* soft gradient blobs */}
      <div style={s.meshA} />
      <div style={s.meshB} />
      <div style={s.meshC} />

      <div style={s.wrap}>
        {/* LEFT hero with simple toggle (keeps your vibe) */}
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

        {/* RIGHT card: Create Account form */}
        <div style={s.card}>
          <div style={s.header}>
            <div style={s.logoRow}>
              <MarcoMonogram lightOn={lightOn} />
              <MarcoWordmark lightOn={lightOn} />
            </div>
            <h3 style={s.h3}>Join the music — free forever.</h3>
          </div>

          <form style={s.form} onSubmit={handleSubmit} noValidate>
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
                <small style={{ ...s.help, color: isEmail(email) ? "#22c55e" : "#fda4af" }}>
                  {isEmail(email) ? "Valid email" : "Invalid email format"}
                </small>
              )}
            </div>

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
                <small style={{ ...s.help, color: rules.match ? "#22c55e" : "#fda4af" }}>
                  {rules.match ? "Passwords match" : "Passwords do not match"}
                </small>
              )}
            </div>

            <div style={{ ...s.options, justifyContent: "flex-start", gap: 10 }}>
              <label style={s.remember}>
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                <span style={{ marginLeft: 8 }}>I accept the Terms of Service</span>
              </label>
            </div>

            {err && <div style={s.error}>{err}</div>}

            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <button type="submit" style={{ ...s.submitBtn, opacity: allGood ? 1 : 0.7 }} disabled={!allGood}>
                Create Account
              </button>
              <button
                type="button"
                onClick={() => onBack && onBack()}
                style={{ ...s.submitBtn, background: "linear-gradient(90deg,#334155,#64748b)", color: "#ffffff" }}
                title="Back to Login"
              >
                Back to Login
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Success Popup */}
      {openSuccess && (
        <div style={s.successOverlay}>
          <div style={s.successCard}>
            <div style={s.successRing} />
            <div style={s.successIconWrap}>
              <SuccessCheck />
            </div>
            <div style={s.successText}>Account Created</div>
            <div style={s.successSub}>Welcome to MARCO, {name || email}!</div>
            <button onClick={() => setOpenSuccess(false)} style={s.successBtn}>Continue</button>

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

/* ---------- tiny helpers ---------- */
function Check({ ok, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: ok ? "#86efac" : "#fca5a5" }}>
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

function SuccessCheck({ size = 64 }) {
  const circle = { fill: "none", stroke: "url(#grad)", strokeWidth: 3 };
  const check = {
    fill: "none",
    stroke: "url(#grad)",
    strokeWidth: 4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeDasharray: 32,
    strokeDashoffset: 32,
    animation: "checkDraw .7s .2s ease forwards",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Success">
      <defs>
        <linearGradient id="grad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="22" style={circle} opacity=".85" />
      <path d="M22 33 L30 41 L45 25" style={check} />
    </svg>
  );
}

/* ---------- Logo bits ---------- */
function MarcoMonogram({ size = 44, lightOn }) {
  const dim = size;
  const accentA = lightOn ? "#8b5cf6" : "#22d3ee";
  const accentB = lightOn ? "#22d3ee" : "#8b5cf6";
  const strokeCol = lightOn ? "rgba(226,232,240,.95)" : "rgba(148,163,184,.95)";
  return (
    <svg width={dim} height={dim} viewBox="0 0 64 64" aria-label="Marco monogram" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="mgrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accentA} />
          <stop offset="100%" stopColor={accentB} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="none" stroke={strokeCol} strokeWidth="1.5" opacity="0.98" />
      <ellipse cx="32" cy="32" rx="28" ry="10" fill="none" stroke="url(#mgrad)" strokeWidth="2" opacity="0.95"
        style={{ transformOrigin: "32px 32px", animation: "logoSpin 9s linear infinite" }} />
      <ellipse cx="32" cy="32" rx="28" ry="10" fill="none" stroke="url(#mgrad)" strokeWidth="2" opacity="0.5"
        style={{ transformOrigin: "32px 32px", transform: "rotate(90deg)", animation: "logoSpin 12s linear infinite reverse" }} />
      {[{x:18,h:16,d:0},{x:24,h:26,d:.12},{x:32,h:34,d:.22},{x:40,h:26,d:.12},{x:46,h:16,d:0}].map((b,i)=>(
        <rect key={i} x={b.x} y={32-b.h/2} width="4" height={b.h} rx="2" fill="url(#mgrad)"
          style={{ transformOrigin: `${b.x+2}px 32px`, animation: `barPulse 1.6s ease-in-out ${b.d}s infinite` }}/>
      ))}
    </svg>
  );
}
function MarcoWordmark({ lightOn }) {
  const fill = lightOn ? "#e2e8f0" : "#cbd5e1";
  return (
    <svg viewBox="0 0 300 60" width="150" height="26" aria-label="MARCO wordmark">
      <defs>
        <linearGradient id="wmgrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={lightOn ? "#8b5cf6" : "#22d3ee"} />
          <stop offset="100%" stopColor={lightOn ? "#22d3ee" : "#8b5cf6"} />
        </linearGradient>
      </defs>
      <text x="0" y="40"
        fontFamily="Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
        fontWeight="800" fontSize="36" letterSpacing="2" fill={fill}>MARCO</text>
      <rect x="0" y="48" width="140" height="2.5" fill="url(#wmgrad)" rx="1.25" />
    </svg>
  );
}

/* ---------- Global CSS for small animations ---------- */
const globalCSS = `
@keyframes logoSpin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
@keyframes barPulse { 0%,100%{transform:scaleY(.85);opacity:.9} 50%{transform:scaleY(1.25);opacity:1} }
@keyframes popIn { 0% { transform: translate(-50%,-50%) scale(.86); opacity: 0; } 70% { transform: translate(-50%,-50%) scale(1.04); opacity: 1; } 100% { transform: translate(-50%,-50%) scale(1); opacity: 1; } }
@keyframes confettiBurst { 0%{transform:translate(-50%,-50%) translate(0,0) rotate(0deg);opacity:1} 80%{opacity:1} 100%{transform:translate(-50%,-50%) translate(var(--tx),var(--ty)) rotate(540deg);opacity:0} }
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
      fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
      position: "relative",
      overflow: "hidden",
    },
    meshA: { position: "fixed", width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(closest-side at 60% 40%, rgba(139,92,246,.35), rgba(34,211,238,.18), transparent 70%)", filter: "blur(30px)", top: -80, left: -80, pointerEvents: "none" },
    meshB: { position: "fixed", width: 580, height: 580, borderRadius: "50%", background: "radial-gradient(closest-side at 40% 60%, rgba(34,211,238,.3), rgba(20,184,166,.18), transparent 70%)", filter: "blur(34px)", bottom: -120, right: -100, pointerEvents: "none" },
    meshC: { position: "fixed", width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(closest-side at 50% 50%, rgba(59,130,246,.28), rgba(147,197,253,.12), transparent 70%)", filter: "blur(26px)", top: "30%", left: "55%", transform: "translate(-50%,-50%)", pointerEvents: "none" },

    wrap: { width: "100%", maxWidth: 1180, display: "grid", gridTemplateColumns: "minmax(420px, 520px) 1fr", gap: 28, alignItems: "stretch" },

    heroPane: { position: "relative", borderRadius: 22, overflow: "hidden", background: "linear-gradient(180deg, rgba(2,6,23,.6), rgba(2,6,23,.8))", border: "1px solid #1f2937", boxShadow: "0 24px 70px rgba(0,0,0,.45)", display: "grid", placeItems: "center", padding: 24, isolation: "isolate" },
    focusGlow: { position: "absolute", inset: 10, borderRadius: 20, boxShadow: "inset 0 0 80px rgba(139,92,246,.16), inset 0 0 160px rgba(34,211,238,.12)", pointerEvents: "none", zIndex: 0 },
    heroInner: { position: "relative", width: "100%", maxWidth: 360, height: 280, display: "grid", placeItems: "center" },
    ring: { position: "absolute", inset: "auto", width: 220, height: 220, borderRadius: "50%", border: "1.5px solid rgba(34,211,238,.28)", boxShadow: "0 0 18px rgba(34,211,238,.22)", transform: "translateZ(0)" },
    heroText: { textAlign: "center", fontSize: 18, fontWeight: 700, color: "#e2e8f0", textShadow: "0 2px 10px rgba(0,0,0,.35)" },
    themeBtn: { marginTop: 14, border: "1px solid rgba(148,163,184,.25)", background: "rgba(2,6,23,.4)", color: "#cbd5e1", padding: "8px 12px", borderRadius: 10, cursor: "pointer" },

    card: { background: "linear-gradient(180deg, rgba(2,6,23,.55), rgba(2,6,23,.72))", border: "1px solid rgba(148,163,184,.2)", borderRadius: 22, padding: 28, maxWidth: 560, width: "100%", boxShadow: "0 24px 70px rgba(0,0,0,.45)", color: "#e5e7eb", backdropFilter: "blur(12px)" },
    header: { marginBottom: 16 },
    logoRow: { display: "flex", alignItems: "center", gap: 12, marginBottom: 8 },
    h3: { margin: "6px 0 0 0", fontSize: 14, color: "#cbd5e1" },

    form: { display: "grid", gap: 14 },
    formGroup: {},
    input: { width: "100%", border: "1.5px solid #334155", borderRadius: 14, padding: "12px 14px", fontSize: 16, outline: "none", transition: "box-shadow .2s, border-color .2s, opacity .2s", color: lightOn ? "#0b1220" : "#ffffff", background: lightOn ? "#ffffff" : "rgba(15,23,42,.85)" },
    help: { display: "block", marginTop: 6 },

    checklist: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10, background: "rgba(255,255,255,.02)", border: "1px solid rgba(148,163,184,.08)", padding: 10, borderRadius: 10 },

    options: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 },
    remember: { display: "flex", alignItems: "center", fontSize: 14, color: "#cbd5e1" },

    error: { fontSize: 14, color: "#fecaca", background: "rgba(185,28,28,.18)", border: "1px solid #7f1d1d", padding: "8px 10px", borderRadius: 12 },

    submitBtn: { width: "100%", borderRadius: 14, padding: "12px 16px", fontWeight: 700, letterSpacing: 0.2, border: "none", cursor: "pointer", background: lightOn ? "linear-gradient(90deg,#8b5cf6,#22d3ee)" : "linear-gradient(90deg,#334155,#64748b)", color: lightOn ? "#0b1220" : "#ffffff", marginTop: 6, boxShadow: lightOn ? "0 10px 30px rgba(34,211,238,.25)" : "0 8px 24px rgba(51,65,85,.35)" },

    // success popup
    successOverlay: { position: "fixed", inset: 0, background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", display: "grid", placeItems: "center", zIndex: 50 },
    successCard: { position: "relative", width: 360, borderRadius: 20, padding: 22, background: "linear-gradient(180deg, rgba(2,6,23,.7), rgba(2,6,23,.92))", border: "1px solid rgba(148,163,184,.25)", boxShadow: "0 30px 80px rgba(0,0,0,.5)", transform: "translate(-50%,-50%)", left: "50%", top: "50%", animation: "popIn .36s ease-out both" },
    successRing: { position: "absolute", inset: -2, borderRadius: 22, background: "conic-gradient(from 0deg, rgba(139,92,246,.3), rgba(34,211,238,.25), rgba(139,92,246,.3))", filter: "blur(16px)", opacity: .5, pointerEvents: "none" },
    successIconWrap: { display: "grid", placeItems: "center", width: 88, height: 88, borderRadius: "50%", margin: "0 auto 10px", background: "radial-gradient(circle at 50% 50%, rgba(34,211,238,.25), rgba(139,92,246,.18))", boxShadow: "inset 0 0 24px rgba(34,211,238,.2), 0 0 24px rgba(34,211,238,.2)" },
    successText: { textAlign: "center", fontSize: 18, fontWeight: 800, color: "#e2e8f0" },
    successSub: { textAlign: "center", fontSize: 13, color: "#cbd5e1", marginTop: 6, marginBottom: 12 },
    successBtn: { width: "100%", borderRadius: 12, padding: "10px 14px", fontWeight: 700, border: "none", cursor: "pointer", background: "linear-gradient(90deg,#8b5cf6,#22d3ee)", color: "#0b1220" },
    confettiLayer: { position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" },
    confetti: { position: "absolute", left: "50%", top: "50%", borderRadius: 2, transformOrigin: "center", animation: "confettiBurst .9s ease-out forwards" },
  };
}