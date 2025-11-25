import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

/* ---------- Global CSS (includes keyframes used by the MARCO logo) ---------- */
const globalCSS = `
  * { box-sizing: border-box; }
  html { font-size: 100%; }
  html,body,#root { height:100%; margin:0; }
  body { background: linear-gradient(180deg,#031025 0%, #041733 100%); color:#dbeafe; font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; }
  .container { max-width:1200px; margin:28px auto; padding:18px; }
  .card { display:grid; grid-template-columns:420px 1fr; gap:16px; padding:16px; border-radius:14px; background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)); border:1px solid rgba(255,255,255,0.04); }
  .card-header { grid-column:1/-1; display:flex; align-items:center; justify-content:space-between; gap:12px; padding-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.03); }
  .brand { display:flex; gap:12px; align-items:center; }
  .brand h1 { margin:0; font-size:1.05rem; font-weight:800; color:#e6eef8; }
  .brand p { margin:0; color:#9fb8ff; font-size:0.95rem; }
  .header-actions { display:flex; gap:8px; }
  .btn { padding:8px 12px; border-radius:10px; background:transparent; border:1px solid rgba(255,255,255,0.04); color:#dbeafe; font-weight:700; cursor:pointer; }
  .btn.primary { background: linear-gradient(90deg,#2563eb,#60a5fa); color:#04202b; border:none; }

  .hero { border-radius:12px; padding:16px; background: rgba(3,10,22,0.25); display:flex; flex-direction:column; align-items:center; gap:12px; min-height:320px; }
  .hero-visual { width:220px; height:220px; display:flex; align-items:center; justify-content:center; border-radius:12px; background: linear-gradient(90deg,#2563eb,#60a5fa); color:#04202b; font-size:40px; font-weight:900; }
  .hero-hint { color:#9fb8ff; text-align:center; font-size:0.98rem; }

  .main { border-radius:12px; padding:12px; background: rgba(3,10,22,0.36); min-height:320px; display:flex; flex-direction:column; gap:12px; }
  .drop { padding:14px; border-radius:10px; border:1px dashed rgba(255,255,255,0.04); background: rgba(255,255,255,0.01); color:#9fb8ff; text-align:center; }
  .progress-bar { height:9px; background: rgba(255,255,255,0.02); border-radius:999px; overflow:hidden; margin-top:8px; }
  .progress-fill { height:100%; background: linear-gradient(90deg,#2563eb,#60a5fa); width:0%; transition: width 200ms linear; }

  .tracks { display:flex; flex-direction:column; gap:10px; margin-top:10px; }
  .track { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px; border-radius:10px; background: rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.02); }
  .track-left { display:flex; align-items:center; gap:12px; min-width:0; }
  .track-icon { width:52px; height:52px; border-radius:10px; display:flex; align-items:center; justify-content:center; background: linear-gradient(90deg,#2563eb,#60a5fa); color:#04202b; font-weight:900; }
  .track-name { font-weight:800; color:#e6eef8; font-size:1rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .track-sub { color:#9fb8ff; font-size:0.95rem; margin-top:6px; }
  .track-actions { display:flex; gap:8px; align-items:center; }
  .small-btn { padding:8px 10px; border-radius:8px; font-weight:800; border:1px solid rgba(255,255,255,0.04); color:#dbeafe; background:transparent; cursor:pointer; }

  .choice-panel { display:flex; gap:10px; justify-content:center; padding:10px; }
  .choice-btn { padding:10px 12px; border-radius:10px; background:transparent; border:1px solid rgba(255,255,255,0.04); color:#dbeafe; cursor:pointer; font-weight:800; }
  .choice-btn.primary { background: linear-gradient(90deg,#2563eb,#60a5fa); color:#04202b; border:none; }

  .rec-indicator { width:10px; height:10px; border-radius:999px; background:#ef4444; display:inline-block; margin-right:8px; box-shadow:0 0 8px rgba(239,68,68,0.6); }
  .no-tracks { padding:18px; text-align:center; color:#9fb8ff; font-size:1rem; }

  /* MARCO logo keyframes used below (as in your marco.jsx) */
  @keyframes logoSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes barPulse { 0%,100%{transform:scaleY(.85);opacity:.9} 50%{transform:scaleY(1.25);opacity:1} }

  /* ensure SVG transform origins apply */
  .marco-svg, .marco-svg * {
    transform-box: fill-box;
    transform-origin: 32px 32px;
  }

  .logo-wrap { display:flex; gap:10px; align-items:center; }
  .wordmark { display:flex; flex-direction:column; line-height:1; }
  .wordmark .title { font-weight:800; color:#e6eef8; letter-spacing:1px; font-size:14px; }
  .wordmark .sub { color:#9fb8ff; font-size:12px; margin-top:2px; }

  .logoRow { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
  .h3 { margin: 6px 0 0 0; font-size: 14px; color: #cbd5e1; }

  @media (max-width:920px) {
    .card { grid-template-columns: 1fr; }
  }
`;

/* ---------- Simple IndexedDB wrapper (no external libs) ---------- */
const DB_NAME = "marco-audio-db";
const DB_VERSION = 1;
const STORE_NAME = "marco-tracks";

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbPut(trackRecord) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(trackRecord);
    req.onsuccess = () => {
      tx.oncomplete = () => { db.close(); resolve(true); };
    };
    req.onerror = () => { db.close(); reject(req.error); };
  });
}

async function dbDelete(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => { tx.oncomplete = () => { db.close(); resolve(true); }; };
    req.onerror = () => { db.close(); reject(req.error); };
  });
}

async function dbGetAll() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => { tx.oncomplete = () => { db.close(); resolve(req.result); }; };
    req.onerror = () => { db.close(); reject(req.error); };
  });
}

/* ---------- MARCO logo pieces (monogram + wordmark) ---------- */
function MarcoMonogram({ size = 48 }) {
  const dim = size;
  const accentA = "#8b5cf6";
  const accentB = "#22d3ee";
  const strokeCol = "rgba(226,232,240,.95)";

  return (
    <svg width={dim} height={dim} viewBox="0 0 64 64" role="img" aria-label="Marco logo" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="mgrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accentA} />
          <stop offset="100%" stopColor={accentB} />
        </linearGradient>
      </defs>

      <circle cx="32" cy="32" r="28" fill="none" stroke={strokeCol} strokeWidth="1.5" opacity="0.98" />
      <ellipse
        cx="32"
        cy="32"
        rx="28"
        ry="10"
        fill="none"
        stroke="url(#mgrad)"
        strokeWidth="2"
        opacity="0.95"
        style={{ transformOrigin: "32px 32px", animation: "logoSpin 9s linear infinite" }}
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

      {[{ x: 18, h: 16, d: 0 }, { x: 24, h: 26, d: 0.12 }, { x: 32, h: 34, d: 0.22 }, { x: 40, h: 26, d: 0.12 }, { x: 46, h: 16, d: 0 }].map(
        (b, i) => (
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
        )
      )}
    </svg>
  );
}

function MarcoWordmark() {
  return (
    <svg viewBox="0 0 300 60" width="160" height="28" aria-label="MARCO wordmark">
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
        fontSize="36"
        letterSpacing="2"
        fill="#e2e8f0"
      >
        MARCO
      </text>
      <rect x="0" y="48" width="140" height="2.5" fill="url(#wmgrad)" rx="1.25" />
    </svg>
  );
}

/* New combined Logo component — used in the header (compact, accessible) */


/* ---------- Main Component (with persistence & recording) ---------- */
export default function MarcoAudioUploadPage() {
  const navigate = useNavigate();

  // tracks: { id, name, url (objectURL), duration (string), playing }
  const [tracks, setTracks] = useState([]);
  const tracksRef = useRef([]);
  const audioRef = useRef(null);
  const inputRef = useRef(null);

  const [currentId, setCurrentId] = useState(null);
  const [progressPercent, setProgressPercent] = useState(0);
  const [showChoice, setShowChoice] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recAvailable, setRecAvailable] = useState(typeof window !== "undefined" && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder));
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  // Manage state + ref
  function updateTracks(updater) {
    setTracks(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      tracksRef.current = next;
      return next;
    });
  }

  // on mount: load saved tracks from IndexedDB
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const saved = await dbGetAll(); // each item has {id, name, blob, duration}
        // convert to object URLs
        const loaded = saved.map((s) => {
          const url = URL.createObjectURL(s.blob);
          return { id: s.id, name: s.name, url, duration: s.duration ?? null, playing: false };
        });
        if (mounted) updateTracks(prev => [...loaded, ...prev]);
      } catch (e) {
        console.warn("Failed to load saved tracks:", e);
      }
    })();

    // create audio element and event listeners
    audioRef.current = new Audio();
    const a = audioRef.current;
    function onEnded() {
      updateTracks(prev => prev.map(t => t.playing ? { ...t, playing: false } : t));
      setCurrentId(null);
      setProgressPercent(0);
    }
    function onTime() {
      if (!a.duration || a.duration === Infinity) return;
      setProgressPercent((a.currentTime / a.duration) * 100);
    }
    a.addEventListener("ended", onEnded);
    a.addEventListener("timeupdate", onTime);

    // record availability
    setRecAvailable(typeof window !== "undefined" && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder));

    return () => {
      mounted = false;
      try {
        a.pause();
        a.removeEventListener("ended", onEnded);
        a.removeEventListener("timeupdate", onTime);
      } catch (e) {}
      // revoke objectURLs
      try {
        tracksRef.current.forEach((t) => { if (t && t.url) try { URL.revokeObjectURL(t.url); } catch (e) {} });
      } catch (e) {}
      tracksRef.current = [];
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // helpers
  function formatTime(sec) {
    if (sec == null || Number.isNaN(sec) || sec === Infinity) return "—:—";
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  // persist a single track to IndexedDB (store blob)
  async function persistTrackToDB({ id, name, file, duration }) {
    try {
      const record = { id, name, blob: file, duration: duration ?? null };
      await dbPut(record);
    } catch (e) {
      console.warn("Failed to persist track:", e);
    }
  }

  // delete track from DB
  async function deleteTrackFromDB(id) {
    try {
      await dbDelete(id);
    } catch (e) {
      console.warn("Failed to delete track from DB:", e);
    }
  }

  // add file(s) (from input or drop)
  function handleFiles(files) {
    if (!files || !files.length) return;
    const fileArray = Array.from(files).filter(f => f && f.type && f.type.startsWith("audio/"));
    if (!fileArray.length) return;

    const newTracks = fileArray.map((file, idx) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}-${idx}`;
      const url = URL.createObjectURL(file);
      return { id, name: file.name, file, url, duration: null, playing: false };
    });

    // add visually
    updateTracks(prev => [...newTracks, ...prev]);

    // persist and read duration
    newTracks.forEach(async (t) => {
      // persist blob
      await persistTrackToDB({ id: t.id, name: t.name, file: t.file });

      // load duration asynchronously
      const a = new Audio();
      a.src = t.url;
      const onMeta = () => {
        const dur = formatTime(a.duration);
        updateTracks(prev => prev.map(p => p.id === t.id ? { ...p, duration: dur } : p));
        // update DB record with duration
        (async () => { try { await dbPut({ id: t.id, name: t.name, blob: t.file, duration: dur }); } catch (e) {} })();
        try { a.removeEventListener("loadedmetadata", onMeta); } catch (e) {}
      };
      const onErr = () => { try { a.removeEventListener("error", onErr); } catch (e) {} };
      a.addEventListener("loadedmetadata", onMeta);
      a.addEventListener("error", onErr);
    });
  }

  function onChangeFiles(e) {
    handleFiles(e.target.files);
    e.target.value = null;
    setShowChoice(false);
  }
  function onDrop(e) { e.preventDefault(); handleFiles(e.dataTransfer.files); setShowChoice(false); }
  function onDragOver(e) { e.preventDefault(); }

  // play/pause
  function playTrack(id) {
    const a = audioRef.current;
    const t = tracksRef.current.find(x => x.id === id);
    if (!t || !a) return;
    try {
      if (currentId === id && !a.paused) {
        a.pause();
        updateTracks(prev => prev.map(z => z.id === id ? { ...z, playing: false } : z));
        setCurrentId(null);
        return;
      }
      a.pause();
      a.src = t.url;
      a.currentTime = 0;
      a.play().catch(() => {});
      setCurrentId(id);
      updateTracks(prev => prev.map(z => ({ ...z, playing: z.id === id })));
    } catch (e) {
      console.warn(e);
    }
  }

  function pauseCurrent() {
    const a = audioRef.current;
    if (!a) return;
    a.pause();
    updateTracks(prev => prev.map(z => z.id === currentId ? { ...z, playing: false } : z));
    setCurrentId(null);
    setProgressPercent(0);
  }

  // remove (visually + db)
  async function removeTrack(id) {
    // revoke url
    const removed = tracksRef.current.find(p => p.id === id);
    if (removed && removed.url) {
      try { URL.revokeObjectURL(removed.url); } catch (e) {}
    }

    updateTracks(prev => prev.filter(p => p.id !== id));
    await deleteTrackFromDB(id);

    if (currentId === id && audioRef.current) {
      try { audioRef.current.pause(); } catch (e) {}
      setCurrentId(null);
      setProgressPercent(0);
    }
  }

  // Recording (MediaRecorder)
  async function startRecording() {
    if (!recAvailable) {
      alert("Recording not available in this browser or context.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunksRef.current = [];
      const options = { mimeType: "audio/webm" };
      const mr = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mr;

      mr.ondataavailable = (e) => { if (e.data && e.data.size) recordedChunksRef.current.push(e.data); };
      mr.onstop = async () => {
        const blob = new Blob(recordedChunksRef.current, { type: recordedChunksRef.current[0]?.type || "audio/webm" });
        const fileName = `recording-${Date.now()}.webm`;
        const file = new File([blob], fileName, { type: blob.type });
        const id = `${Date.now()}-${Math.random().toString(36).slice(2,9)}-rec`;
        const url = URL.createObjectURL(file);
        const newTrack = { id, name: fileName, file, url, duration: null, playing: false };

        updateTracks(prev => [newTrack, ...prev]);
        // persist
        await persistTrackToDB({ id, name: fileName, file });
        // load duration and update both UI + DB
        const a = new Audio();
        a.src = url;
        a.addEventListener("loadedmetadata", () => {
          const dur = formatTime(a.duration);
          updateTracks(prev => prev.map(p => p.id === id ? { ...p, duration: dur } : p));
          (async () => { try { await dbPut({ id, name: fileName, blob: file, duration: dur }); } catch (e) { console.warn(e); } })();
          try { a.remove(); } catch (e) {}
        });
      };

      mr.start();
      setIsRecording(true);
      setShowChoice(false);
    } catch (e) {
      console.error(e);
      alert("Microphone access denied or unavailable.");
    }
  }

  function stopRecording() {
    const mr = mediaRecorderRef.current;
    if (mr && mr.state !== "inactive") {
      mr.stop();
      try { const s = mr.stream?.getTracks() || []; s.forEach(t => t.stop()); } catch (e) {}
    }
    mediaRecorderRef.current = null;
    setIsRecording(false);
  }

  // Upload choice helpers
  function openUploadChoice() { setShowChoice(true); }
  function chooseFilesDirect() { if (inputRef.current) inputRef.current.click(); setShowChoice(false); }
  function chooseRecord() { startRecording(); }

  // inline small styles
  const inline = { heroText: { fontSize: 40 }, searchStyle: { padding: 8, borderRadius: 8, border: "1px solid rgba(255,255,255,0.04)", background: "transparent", color: "#dbeafe" } };

  return (
    <div>
      <style>{globalCSS}</style>

      <div className="container">
        <div className="card" role="region" aria-label="Marco audio upload">
          <div className="card-header">
            <div className="brand">
              <MarcoMonogram lightOn={false} />
              <MarcoWordmark lightOn={false} />
            </div>

            <div className="header-actions">
              <button className="btn" onClick={() => navigate("/home")}>Home</button>
              <button className="btn" onClick={() => navigate("/profile")}>Profile</button>
              <button className="btn primary" onClick={openUploadChoice}>Upload</button>
              <button className="btn" onClick={() => navigate("/")}>Logout</button>
            </div>
          </div>

          {/* left */}
          <div className="hero">
            <div className="hero-visual" role="img" aria-label="Album art placeholder">
              <div style={inline.heroText}>🎵</div>
            </div>

            <div style={{ textAlign: "center" }}>
              <div style={{ fontWeight: 800, color: "#e6eef8" }}>Marco Uploads</div>
              <div className="hero-hint">Add songs or record voice. Uploaded tracks are saved to your browser (IndexedDB).</div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn" onClick={() => { updateTracks(prev => []); try { tracksRef.current.forEach(t=>t.url && URL.revokeObjectURL(t.url)); } catch(e){} }}>Clear Visible</button>
              <button className="btn" onClick={() => (async () => {
                if (!confirm("Also clear saved tracks from browser storage? This will delete saved songs permanently.")) return;
                try {
                  const saved = await dbGetAll();
                  for (const s of saved) { try { await dbDelete(s.id); } catch (e) {} }
                  updateTracks(() => []);
                  alert("Saved tracks cleared.");
                } catch (e) { alert("Failed to clear saved tracks."); }
              })()}>Clear Saved</button>
            </div>

            <div>
              {isRecording ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="rec-indicator" aria-hidden />
                  <strong style={{ color: "#ffdede" }}>Recording…</strong>
                  <button className="btn" onClick={stopRecording}>Stop</button>
                </div>
              ) : (
                <div style={{ color: "#9fb8ff" }}>{recAvailable ? "Record with Upload → Record voice" : "Recording not available here."}</div>
              )}
            </div>
          </div>

          {/* right main */}
          <div className="main">
            <div>
              <input ref={inputRef} id="file" type="file" accept="audio/*" multiple onChange={onChangeFiles} style={{ display: "none" }} />
              <div className="drop" onDrop={onDrop} onDragOver={onDragOver} aria-label="Drop audio files here">
                Drag & drop audio files here or use Upload (top-right)
              </div>

              <div className="progress-bar" aria-hidden>
                <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
                <div style={{ color: "#9fb8ff", fontWeight: 700 }}>Library</div>
                <div style={{ color: "#9fb8ff" }}>Tracks: <strong style={{ marginLeft: 6 }}>{tracks.length}</strong></div>
              </div>

              <div className="tracks" role="list">
                {tracks.length === 0 ? (
                  <div className="no-tracks">No tracks yet — add songs to appear here.</div>
                ) : tracks.map(t => (
                  <div key={t.id} className="track" role="listitem" aria-label={t.name}>
                    <div className="track-left">
                      <div className="track-icon" aria-hidden>{(t.name && t.name[0])?.toUpperCase() || "M"}</div>
                      <div style={{ minWidth: 0 }}>
                        <div className="track-name" title={t.name}>{t.name}</div>
                        <div className="track-sub">{t.duration ?? "loading..."}</div>
                      </div>
                    </div>

                    <div className="track-actions">
                      <button className="small-btn" onClick={() => t.playing ? pauseCurrent() : playTrack(t.id)}>{t.playing ? "Pause" : "Play"}</button>
                      <button className="small-btn" onClick={() => removeTrack(t.id)}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 12, textAlign: "center", color: "#9fb8ff" }}>
                Files are stored locally in your browser (IndexedDB). They are not uploaded to any server.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload choice modal */}
      {showChoice && (
        <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(2,6,23,0.5)", zIndex: 1200 }}>
          <div style={{ width: 420, borderRadius: 12, padding: 18, background: "#071022", border: "1px solid rgba(255,255,255,0.04)" }}>
            <div style={{ fontWeight: 900, fontSize: 16, color: "#e6eef8", marginBottom: 8 }}>Add audio</div>
            <div style={{ color: "#9fb8ff", marginBottom: 14 }}>Choose how to add a song to MARCO.</div>

            <div className="choice-panel">
              <button className="choice-btn primary" onClick={chooseFilesDirect}>Upload file(s)</button>
              <button className="choice-btn" onClick={() => { if (!recAvailable) alert("Recording unavailable"); else chooseRecord(); }}>{recAvailable ? "Record voice" : "Record (not supported)"}</button>
              <button className="choice-btn" onClick={() => setShowChoice(false)}>Cancel</button>
            </div>

            {!recAvailable && <div style={{ marginTop: 12, color: "#ffcccb", fontSize: 13 }}>Recording requires HTTPS and browser support.</div>}
          </div>
        </div>
      )}
    </div>
  );
}
