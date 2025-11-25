// Home.jsx
import React, { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Starboy from "./Starboy.mp3";
import Babybaby from "./Babybaby.mp3";
import Myselfandthenight from "./Myselfandthenight.mp3";
import alanwalkerthespectre from "./alanwalkerthespectre.mp3";
import Tumhiho from "./Tumhiho.mp3";
import DadaKishanKiJai from "./DadaKishanKiJai.mp3";
import KaliShaktiFromMaa from "./KaliShaktiFromMaa.mp3";
import TranceofOmiFromTheyCallHimOG from "./TranceofOmiFromTheyCallHimOG.mp3";
import IAmTheDanger from "./IAmTheDanger.mp3";
import Akhanda2 from "./Akhanda2.mp3";
import BoomBoom from "./BoomBoom.mp3";
import Psycho from "./Psycho.mp3";
import TereIshkMein from "./TereIshkMein.mp3";
import TheMysteriousSurrender from "./TheMysteriousSurrender.mp3";
import HomeReprise from "./HomeReprise.mp3";
import NinnaleKaledodenaa from "./NinnaleKaledodenaa.mp3";
import MahadevaMahadeva from "./MahadevaMahadeva.mp3";
import Chekavar from "./Chekavar.mp3";
import RebelSongFromKantara from "./RebelSongFromKantara.mp3";
import Thooriga from "./Thooriga.mp3";

/* ---------- IndexedDB wrapper (same as Upload.jsx) ---------- */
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



/* ---------- MarcoMonogram ---------- */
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

/* ---------- Home (full file) ---------- */
export default function Home() {
  const navigate = useNavigate();
  const [playing, setPlaying] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeFolder, setActiveFolder] = useState("All");
  const [search, setSearch] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [volume, setVolume] = useState(1);
  const audioRef = useRef(null);
  const s = useMemo(() => styles(), []);

  const folders = ["All", "English", "Hindi", "Telugu", "Malayalam", "Tamil", "Kannada", "Uploaded", "Favorites"];

  const [uploadedSongs, setUploadedSongs] = useState([]);
  const [favorites, setFavorites] = useState([]);

  // Load favorites from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('marco-favorites');
    if (saved) setFavorites(JSON.parse(saved));
  }, []);

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem('marco-favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (songId) => {
    setFavorites(prev => prev.includes(songId) ? prev.filter(id => id !== songId) : [...prev, songId]);
  };

  // Load uploaded songs from IndexedDB
  const loadUploadedSongs = useCallback(async () => {
    try {
      const tracks = await dbGetAll();
      const formatted = tracks.map(track => ({
        id: track.id,
        title: track.name || "Unknown Title",
        artist: "Uploaded", // Default artist
        dur: track.duration || "0:00",
        art: "https://via.placeholder.com/300x300/8b5cf6/ffffff?text=Uploaded", // Default album art
        src: URL.createObjectURL(track.blob), // Create object URL for the blob
      }));
      setUploadedSongs(formatted);
    } catch (error) {
      console.error("Failed to load uploaded songs:", error);
    }
  }, []);

  // Load on mount
  useEffect(() => {
    loadUploadedSongs();
  }, [loadUploadedSongs]);

  // Reload when window gains focus (e.g., user navigates back)
  useEffect(() => {
    const handleFocus = () => loadUploadedSongs();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadUploadedSongs]);


  // IMPORTANT: Use browser-accessible URLs. For local test files, put them in `public/` and reference like "/Starboy-128kbps.mp3"
  const sampleSongs = useMemo(() => {
    const songs = {
      English: [
        { id: "en1", title: "Star Boy", artist: "Nova Lane", dur: "3:28", art: "https://m.media-amazon.com/images/I/91BiYKRKU8L.jpg", src: Starboy },
        { id: "en2", title: "Justin baby", artist: "Justin bebier", dur: "4:02", art: "https://assets.mycast.io/actor_images/actor-baby-justin-bieber-274365_large.jpg?1632411416", src: Babybaby },
        { id: "en3", title: "Myself &  the night", artist: "Alan Walker", dur: "4:10", art: "https://i.ytimg.com/vi/nSkDpIj0Y7w/sddefault.jpg?sqp=-oaymwEWCJADEOEBIAQqCghqEJQEGHgg6AJIWg&rs=AMzJL3k2p6sVXL-TLarUaFJWDumiY3p7tg", src: Myselfandthenight },
        { id: "en4", title: "Spectre", artist: "Alan Walker", dur: "3:45", art: "https://mp3.co/public/img/artist/16/alan-walker.280.jpg", src: alanwalkerthespectre },
      ],
      Hindi: [
        { id: "hi1", title: "Aashiqui 2", artist: "Ankit Tiwari", dur: "4:21", art: "https://www.pagaiworld.com/covers/tum-hi-ho-mithoon_4.jpg", src: Tumhiho },
        { id: "hi2", title: "Dada kishan ki jai", artist: "Sukhwinder singh", dur: "4:01", art: "https://pagalworldmusic.com/downloads/cover/4577410/4577410.jpg", src: DadaKishanKiJai },
        { id: "hi3", title: "Kali shakti from maa", artist: "Usha Uthup", dur: "2:53", art: "https://pagalworldmusic.com/downloads/cover/4573218/4573218.jpg", src: KaliShaktiFromMaa },
      ],
      Telugu: [
        { id: "te1", title: "OG", artist: "Thaman", dur: "2:47", art: "https://pagalworldmusic.com/downloads/cover/4575845/4575845.jpg", src: TranceofOmiFromTheyCallHimOG },
        { id: "te2", title: "Coolie", artist: "Anriudh", dur: "3:34", art: "https:static1.srcdn.com/wordpress/wp-content/uploads/2024/12/a-coolie-promo-image-featuring-rajinikanth-with-a-clenched-fist.jpg", src: IAmTheDanger},
        { id: "te3", title: "Akanda 2", artist: "Shankar", dur: "4:04", art: "https://pagalworldmusic.com/downloads/cover/4577886/4577886.jpg", src: Akhanda2},
        { id:"tel4", title: "Dude", artist: "Sanapathi", dur: "4:00", art:"https://pagalworldmusic.com/downloads/cover/4577428/4577428.jpg",src: BoomBoom},
        { id: "tel5", title:"mark", artist:"Rambabu",dur:"4:25",art:"https://pagalworldmusic.com/downloads/cover/4576784/4576784.jpg", src: Psycho},
        { id: "tel6", title:"Navarasa", artist:"Karthik",dur:"4:49",art: "https://pagalworldmusic.com/downloads/cover/4548961/4548961.jpg", src: Thooriga}
      ],
      Malayalam : [
        { id: "m1", title: "Chekavar", artist: "Sajeer Koppam", dur: "3:30", art: "https://pagalworldmusic.com/downloads/cover/4577938/4577938.jpg", src: Chekavar},
        { id: "m2", title: "Kantara", artist: "Sai Vignesh", dur: "3:58", art: "https://pagalworldmusic.com/downloads/cover/4576735/4576735.jpg", src: RebelSongFromKantara },
      ],
      Tamil: [
        { id: "t1", title: "Tere Ishk Mein", artist: "A.R.Rehman", dur: "5:50", art: "https://pagalworldmusic.com/downloads/cover/4577870/4577870.jpg", src: TereIshkMein },
        { id: "t2", title: "The Mysterous surrender", artist: "Karan B krupa", dur: "2:30", art:"https://pagalworldmusic.com/downloads/cover/4575285/4575285.jpg", src: TheMysteriousSurrender},
        {id: "t3", title: "Bad Girl", artist: "Amit", dur: "2:18", art: "https://pagalworldmusic.com/downloads/cover/4574831/4574831.jpg", src: HomeReprise}
      ],
      Kannada : [
        { id: "k1", title: "ninnale Kaledodenaa", artist: "Kalyan Manjunath", dur: "2:34", art: "https://pagalworldmusic.com/downloads/cover/4577702/4577702.jpg", src: NinnaleKaledodenaa },
        { id: "k2", title: "DDD", artist: "Suraj Jois", dur: "4:16", art: "https://pagalworldmusic.com/downloads/cover/4577699/4577699.jpg", src: MahadevaMahadeva },
      ],
      Uploaded: uploadedSongs,
      Favorites: [],
      All: [],
    };
    songs.All = Object.keys(songs).flatMap(k => (k === "All" || k === "Favorites" ? [] : songs[k]));
    songs.Favorites = songs.All.filter(song => favorites.includes(song.id));
    return songs;
  }, [uploadedSongs, favorites]);

  const visible = sampleSongs[activeFolder].filter(sg => {
    if (!search) return true;
    const q = search.toLowerCase();
    return sg.title.toLowerCase().includes(q) || sg.artist.toLowerCase().includes(q);
  });

  const playRandomSong = () => {
    const allSongs = sampleSongs.All;
    if (allSongs.length === 0) return;
    const available = allSongs.filter(s => s.id !== playing?.id);
    if (available.length === 0) {
      // If only one song total, play it again
      playSong(allSongs[0]);
      return;
    }
    const randomIndex = Math.floor(Math.random() * available.length);
    const randomSong = available[randomIndex];
    playSong(randomSong);
  };

  async function playSong(song) {
    if (!song || !song.src) {
      console.warn("Song has no src:", song);
      return;
    }

    // toggle if same song
    if (playing && playing.id === song.id) {
      if (audioRef.current) {
        if (isPlaying) audioRef.current.pause();
        else {
          try {
            await audioRef.current.play();
          } catch (e) {
            console.warn(e);
          }
        }
      }
      return;
    }

    setPlaying(song);
    setProgressPct(0);
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    audioRef.current.src = song.src;
    audioRef.current.load();
    try {
      await audioRef.current.play();
    } catch (err) {
      console.warn("Playback failed (autoplay?):", err);
    }
  }

  const togglePlay = async () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else {
      try {
        await audioRef.current.play();
      } catch (e) {
        console.warn(e);
      }
    }
  };

  function seekTo(evt) {
    if (!audioRef.current || !audioRef.current.duration) return;
    const rect = evt.currentTarget.getBoundingClientRect();
    const x = evt.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, x / rect.width));
    audioRef.current.currentTime = pct * audioRef.current.duration;
  }

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    function onPlay() { setIsPlaying(true); }
    function onPause() { setIsPlaying(false); }
    function onTime() {
      if (!audio.duration || isNaN(audio.duration)) return;
      const pct = (audio.currentTime / audio.duration) * 100;
      setProgressPct(pct);
    }
    function onEnded() {
      setIsPlaying(false);
      setProgressPct(0);
      playRandomSong();
    }
    function onError(e) { console.error("Audio error", e); }

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, []);

  useEffect(() => {
    if (playing) {
      const el = document.getElementById("player-toast");
      if (el) {
        el.animate([{ transform: "translateY(14px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 300, easing: "ease-out" });
      }
    }
  }, [playing]);

  return (
    <div style={s.page}>
      <style>{cssText}</style>

      <aside
        style={{
          ...s.sidebar,
          width: sidebarOpen ? 240 : 64,
          minWidth: sidebarOpen ? 220 : 64,
        }}
      >
        <div style={s.brandRow}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              onClick={() => setSidebarOpen(v => !v)}
              style={{ cursor: "pointer" }}
              aria-label="Toggle sidebar"
              title={sidebarOpen ? "Collapse" : "Expand"}
            >
              <MarcoMonogram />
            </div>
            {sidebarOpen && (
              <>
                <div style={s.brandTitle}>MARCO</div>
                <div style={s.brandSub}>Your music library</div>
              </>
            )}
          </div>
        </div>

        {sidebarOpen && <div style={s.folderLabel}>Your Library</div>}
        <nav style={{ ...s.folderList, paddingRight: sidebarOpen ? 0 : 6 }}>
          {folders.map(f => (
            <button
              key={f}
              onClick={() => setActiveFolder(f)}
              style={{
                ...s.folderItem,
                ...(activeFolder === f ? s.folderItemActive : {}),
                display: "flex",
                alignItems: "center",
                gap: 8,
                justifyContent: sidebarOpen ? "flex-start" : "center",
                paddingLeft: sidebarOpen ? 10 : 6,
                paddingRight: sidebarOpen ? 10 : 6,
              }}
            >
              {/* small icon letter when collapsed */}
              <span style={{ width: 28, textAlign: "center", fontWeight: 800 }}>{sidebarOpen ? f[0] : f[0]}</span>
              {sidebarOpen && <span style={{ textTransform: "none" }}>{f}</span>}
            </button>
          ))}
        </nav>

        <div style={s.divider} />

        {sidebarOpen && (
          <div style={s.quickPlay}>
            <div style={s.qTitle}>Quick Picks</div>
            <button style={s.qBtn} onClick={() => playSong(sampleSongs.English[0])}>Play English Hits</button>
            <button style={s.qBtn} onClick={() => playSong(sampleSongs.Hindi[0])}>Play Hindi Hits</button>
          </div>
        )}

        {sidebarOpen && (
          <div style={s.subscription}>
            <div style={s.subTitle}>Go Ad-Free</div>
            <div style={s.subDesc}>Subscribe for uninterrupted listening, offline saves, and priority support.</div>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button
                style={s.subBtn}
                onClick={() => navigate("/Payment")}
              >
                Subscribe — No Ads
              </button>
              <div style={s.subPrice}>₹59/mo</div>
            </div>
            <button style={s.iconBtn} onClick={() => navigate("/")}>
              Logout
            </button>
          </div>
        )}

        <div style={{ flex: 1 }} />
        <div style={s.sidebarFooter}>{sidebarOpen ? "© MARCO • Your world of songs" : "© MARCO"}</div>
      </aside>

      <main style={{ ...s.main }}>
        <header style={s.header}>
          <div style={s.searchWrap}>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search songs, artists..." style={s.searchInput} />
          </div>
          <div style={s.rightTools}>
            <button style={s.iconBtn} onClick={() => navigate("/upload")}>Upload</button>
            <button style={s.iconBtn} onClick={() => navigate("/profile")}>Profile</button>
          </div>
        </header>



        <section style={s.heroSection}>
          <div style={s.heroLeft}>
            <div style={s.heroTitle}>Welcome back — listen to the future</div>
            <div style={s.heroSub}>Made for you: fresh drops across languages, spatial mixes and AI-curated radio.</div>
            <div style={s.heroActions}>
              <button style={s.primary} onClick={() => playSong(sampleSongs.All[0])}>Play personalized mix</button>
              <button style={s.ghost} onClick={() => setActiveFolder("All")}>Browse all</button>
            </div>
          </div>
          <div style={s.heroRight}>
            <div style={s.heroArtWrap}>
              <img src="https://static.vecteezy.com/system/resources/previews/037/044/052/non_2x/ai-generated-studio-shot-of-black-headphones-over-music-note-explosion-background-with-empty-space-for-text-photo.jpg" alt="hero" style={s.heroArt} />
            </div>
          </div>
        </section>

        <section style={s.section}>
          <div style={s.sectionHeader}>
            <h3>Playlists & New Releases</h3>
            <div style={s.sectionMeta}>Language: <strong>{activeFolder}</strong></div>
          </div>

          <div style={s.cardGrid}>
            {visible.length === 0 ? (
              <div style={s.empty}>No songs in this folder yet — try "All"</div>
            ) : visible.map(song => (
              <article key={song.id} style={s.card}>
                <div style={s.cardArtWrap} onClick={() => playSong(song)}>
                  <img src={song.art} alt={song.title} style={s.cardArt} />
                  <div style={s.playOverlay}>▶</div>
                  <div
                    style={{
                      ...s.favoriteOverlay,
                      color: favorites.includes(song.id) ? "#ff6b6b" : "#ffffff",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(song.id);
                    }}
                  >
                    {favorites.includes(song.id) ? "♥" : "♡"}
                  </div>
                </div>
                <div style={s.cardBody}>
                  <div style={s.cardTitle}>{song.title}</div>
                  <div style={s.cardMeta}>{song.artist} • {song.dur}</div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <div id="player-toast" style={s.player}>
        <audio ref={audioRef} />

        {playing ? (
          <>
            <div style={s.playerLeft}>
              <img src={playing.art} alt={playing.title} style={s.playerArt} />
              <div style={s.playerInfo}>
                <div style={s.playerTitle}>{playing.title}</div>
                <div style={s.playerArtist}>{playing.artist}</div>
              </div>
            </div>

            <div style={s.playerControls}>
              <button style={s.ctrlBtn} onClick={() => {
                const currentIndex = visible.findIndex(s => s.id === playing?.id);
                if (currentIndex !== -1) {
                  const prevIndex = (currentIndex - 1 + visible.length) % visible.length;
                  playSong(visible[prevIndex]);
                }
              }}>⟨</button>
              <button style={s.playBtn} onClick={togglePlay}>{isPlaying ? "⏸" : "▶"}</button>
              <button style={s.ctrlBtn} onClick={() => {
                const currentIndex = visible.findIndex(s => s.id === playing?.id);
                if (currentIndex !== -1) {
                  const nextIndex = (currentIndex + 1) % visible.length;
                  playSong(visible[nextIndex]);
                }
              }}>⟩</button>
            </div>

            <div style={s.playerRight}>
              <div style={{ ...s.progress, cursor: "pointer" }} onClick={seekTo}>
                <div style={{ ...s.progressBar, width: `${progressPct}%` }} />
              </div>
              <div style={s.volWrap}>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={(e) => {
                    const newVol = parseFloat(e.target.value);
                    setVolume(newVol);
                    if (audioRef.current) audioRef.current.volume = newVol;
                  }}
                  style={s.volumeSlider}
                />
              </div>
            </div>
          </>
        ) : (
          <div style={s.playerEmpty}>Nothing playing — tap a card to play</div>
        )}
      </div>
    </div>
  );
}

/* ---------- Inline CSS (kept) ---------- */
const cssText = `
:root { --glass: rgba(255,255,255,0.04); --neonA: #8b5cf6; --neonB: #22d3ee; --accent: linear-gradient(90deg,var(--neonA),var(--neonB)); }
*{box-sizing:border-box}
body,html,#root{height:100%}

@keyframes logoSpin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
@keyframes barPulse { 0%,100%{transform:scaleY(.85);opacity:.9} 50%{transform:scaleY(1.25);opacity:1} }
`;

/* ---------- styles() (explicit full content) ---------- */
function styles() {
  return {
    page: {
      minHeight: "100vh",
      display: "flex",
      gap: 24,
      padding: 28,
      background:
        "radial-gradient(1200px 600px at 15% 10%, rgba(139,92,246,0.14), transparent 12%), radial-gradient(800px 400px at 85% 80%, rgba(34,211,238,0.12), transparent 16%), linear-gradient(180deg,#030712,#071025)",
      color: "#e6eef8",
      fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
    },

    sidebar: {
      display: "flex",
      flexDirection: "column",
      padding: 18,
      borderRadius: 18,
      background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
      border: "1px solid rgba(255,255,255,0.04)",
      boxShadow: "0 20px 60px rgba(2,6,23,0.6)",
      transition: "width .28s ease, min-width .28s ease, padding .2s ease",
      alignItems: "stretch",
      height: "100%",
      overflow: "auto",
    },
    brandRow: { display: "flex", alignItems: "center", gap: 12, marginBottom: 12 },
    logoCircle: { width: 46, height: 46, borderRadius: 12, display: "grid", placeItems: "center", fontWeight: 800, fontSize: 20, background: "linear-gradient(135deg,var(--neonA),var(--neonB))", color: "#041023", boxShadow: "0 6px 18px rgba(139,92,246,0.18)" },
    brandTitle: { fontWeight: 800, fontSize: 14 },
    brandSub: { fontSize: 12, color: "rgba(226,232,240,0.6)" },

    folderLabel: { marginTop: 4, marginBottom: 6, fontSize: 12, color: "rgba(226,232,240,0.65)" },
    folderList: { display: "flex", flexDirection: "column", gap: 8 },
    folderItem: { textAlign: "left", background: "transparent", color: "#cfe8ff", border: "none", padding: "8px 10px", borderRadius: 10, cursor: "pointer", fontSize: 14 },
    folderItemActive: { background: "linear-gradient(90deg, rgba(139,92,246,0.12), rgba(34,211,238,0.08))", boxShadow: "inset 0 0 18px rgba(255,255,255,0.02)", borderLeft: "3px solid var(--neonA)" },

    divider: { height: 1, background: "rgba(255,255,255,0.025)", margin: "14px 0", borderRadius: 2 },
    quickPlay: { display: "flex", flexDirection: "column", gap: 8 },
    qTitle: { fontSize: 12, color: "rgba(226,232,240,0.7)" },
    qBtn: { padding: "8px 10px", borderRadius: 10, border: "none", cursor: "pointer", background: "linear-gradient(90deg,var(--neonA),var(--neonB))", color: "#041023", fontWeight: 700 },

    /* Subscription styles (new) */
    subscription: {
      marginTop: 14,
      padding: 12,
      borderRadius: 12,
      background: "linear-gradient(180deg, rgba(37,99,235,0.06), rgba(96,165,250,0.04))",
      border: "1px solid rgba(96,165,250,0.08)",
      display: "flex",
      flexDirection: "column",
    },
    subTitle: { fontWeight: 800, fontSize: 14, color: "#e6eef8" },
    subDesc: { fontSize: 12, color: "rgba(226,232,240,0.7)", marginTop: 6 },
    subBtn: { padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer", background: "linear-gradient(90deg,var(--neonA),var(--neonB))", color: "#041023", fontWeight: 800 },
    subPrice: { alignSelf: "center", color: "rgba(226,232,240,0.8)", fontWeight: 800, padding: "6px 8px", borderRadius: 8 },

    sidebarFooter: { fontSize: 12, color: "rgba(226,232,240,0.5)", marginTop: 12 },

    main: { flex: 1, display: "flex", flexDirection: "column", gap: 18 },
    header: { display: "flex", justifyContent: "space-between", alignItems: "center" },
    searchWrap: { flex: 1 },
    searchInput: { width: "100%", padding: "12px 16px", borderRadius: 12, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", color: "#e6eef8", outline: "none" },
    rightTools: { display: "flex", gap: 10 },

    iconBtn: { padding: "10px 12px", borderRadius: 10, border: "none", background: "rgba(255,255,255,0.02)", color: "#dbeefe", cursor: "pointer" },

    heroSection: { display: "flex", gap: 18, alignItems: "center", padding: 18, borderRadius: 16, background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))", border: "1px solid rgba(255,255,255,0.03)" },
    heroLeft: { flex: 2 },
    heroTitle: { fontSize: 28, fontWeight: 800, marginBottom: 8, letterSpacing: "-0.02em" },
    heroSub: { color: "rgba(226,232,240,0.7)", marginBottom: 12 },
    heroActions: { display: "flex", gap: 10 },
    primary: { padding: "10px 14px", borderRadius: 12, border: "none", cursor: "pointer", background: "linear-gradient(90deg,var(--neonA),var(--neonB))", color: "#041023", fontWeight: 800 },
    ghost: { padding: "10px 14px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.04)", background: "transparent", color: "#e6eef8", cursor: "pointer" },

    heroRight: { width: 420, display: "flex", justifyContent: "center", alignItems: "center" },
    heroArtWrap: { width: 420, height: 240, borderRadius: 12, overflow: "hidden", boxShadow: "0 18px 60px rgba(2,6,23,0.6)", border: "1px solid rgba(255,255,255,0.03)" },
    heroArt: { width: "100%", height: "100%", objectFit: "cover", filter: "saturate(110%) contrast(105%)", transform: "scale(1.02)" },

    section: { marginTop: 6 },
    sectionHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
    cardGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14 },

    card: { background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(255,255,255,0.03)", cursor: "pointer", transition: "transform .18s ease, box-shadow .18s ease" },
    cardArtWrap: { position: "relative", width: "100%", paddingTop: "100%", overflow: "hidden" },
    cardArt: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" },
    playOverlay: { position: "absolute", right: 10, bottom: 10, background: "linear-gradient(90deg, var(--neonA), var(--neonB))", padding: "8px 10px", borderRadius: 10, fontWeight: 800, color: "#041023" },
    favoriteOverlay: { position: "absolute", right: 50, bottom: 10, background: "rgba(0,0,0,0.5)", padding: "6px 8px", borderRadius: 8, fontSize: 16.16, cursor: "pointer", userSelect: "none" },
    cardBody: { padding: 10 },
    cardTitle: { fontWeight: 700, fontSize: 14, marginBottom: 4, color: "#eaf6ff" },
    cardMeta: { fontSize: 12, color: "rgba(226,232,240,0.6)" },

    empty: { color: "rgba(226,232,240,0.6)", padding: 28, gridColumn: "1/-1", textAlign: "center" },

    player: { position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 18, width: "92%", maxWidth: 1100, background: "linear-gradient(90deg, rgba(5,10,20,0.8), rgba(2,6,23,0.86))", padding: "10px 14px", borderRadius: 14, border: "1px solid rgba(255,255,255,0.03)", display: "flex", alignItems: "center", gap: 12 },
    playerLeft: { display: "flex", alignItems: "center", gap: 10 },
    playerArt: { width: 56, height: 56, borderRadius: 8, objectFit: "cover" },
    playerInfo: {},
    playerTitle: { fontWeight: 800, fontSize: 14 },
    playerArtist: { fontSize: 12, color: "rgba(226,232,240,0.65)" },

    playerControls: { display: "flex", gap: 10, alignItems: "center", marginLeft: "auto" },
    ctrlBtn: { padding: "8px 10px", borderRadius: 10, border: "none", background: "rgba(255,255,255,0.02)", color: "#dbeefe", cursor: "pointer" },
    playBtn: { padding: "10px 14px", borderRadius: 12, border: "none", background: "linear-gradient(90deg,var(--neonA),var(--neonB))", color: "#041023", cursor: "pointer", fontWeight: 800 },

    playerRight: { display: "flex", alignItems: "center", gap: 10 },
    progress: { width: 180, height: 6, background: "rgba(255,255,255,0.03)", borderRadius: 6, overflow: "hidden" },
    progressBar: { height: "100%", background: "linear-gradient(90deg,var(--neonA),var(--neonB))" },
    volWrap: { display: "flex", alignItems: "center", gap: 8 },
    volumeSlider: { width: 80, height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 2, outline: "none", cursor: "pointer" },

    playerEmpty: { color: "rgba(226,232,240,0.7)", padding: 12, textAlign: "center" }
  };
}
