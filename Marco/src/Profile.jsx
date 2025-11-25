// src/Profile.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, updateProfile } from "./auth";
import { toast } from "react-toastify";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    country: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const autoNavRef = useRef(null);

  /* ---------------- LOAD PROFILE ---------------- */
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        if (data.error) {
          toast.error(data.error);
          return;
        }

        setUser(data);
        setFormData({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          bio: data.bio || "",
          country: data.country || "",
        });
      } catch {
        toast.error("Failed to load profile!");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();

    // cleanup auto nav timer if any
    return () => {
      if (autoNavRef.current) clearTimeout(autoNavRef.current);
    };
  }, []);

  const openAndAutoNav = () => {
    autoNavRef.current = setTimeout(() => {
      navigate("/home");
    }, 1200);
  };

  /* ---------------- HANDLE INPUT ---------------- */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ---------------- SAVE PROFILE ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await updateProfile(formData);
      if (data.error) {
        toast.error(data.error);
        return;
      }

      setUser(data);
      toast.success("Profile updated!");
      setIsEditing(false);
    } catch {
      toast.error("Failed to update profile!");
    }
  };

  /* ---------------- LOADING ---------------- */
  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030712] text-white">
        Loading profile...
      </div>
    );

  /* ---------------- ERROR ---------------- */
  if (!user)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030712] text-white">
        Error loading profile
      </div>
    );

  /* ---------------- MAIN UI ---------------- */
  return (
    <div className="min-h-screen flex flex-col bg-[#030712] text-white">
      {/* small global CSS for logo animation */}
      <style>{globalCSS}</style>

      {/* HEADER */}
      <header className="w-full border-b border-white/10 bg-black/40 backdrop-blur flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <MarcoLogo />
          <div className="leading-tight">
            <div className="text-xs font-semibold tracking-[0.2em] text-slate-200">
              MARCO
            </div>
            <div className="text-[11px] text-slate-400">
              All languages. One place.
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate("/home")}
          className="text-xs md:text-sm px-3 py-1.5 rounded-full border border-sky-400/70 text-sky-100 hover:bg-sky-500/10 transition"
        >
          ⬅ Back to Home
        </button>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex justify-center items-center px-4 py-8 relative overflow-hidden">
        {/* background glow blobs */}
        <div className="pointer-events-none absolute -top-24 -left-40 w-80 h-80 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-40 w-96 h-96 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative max-w-5xl w-full grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* LEFT PANEL */}
          <div className="p-6 bg-white/5 border border-white/10 rounded-2xl flex flex-col items-center shadow-xl shadow-black/40">
            <div className="w-28 h-28 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 flex items-center justify-center text-4xl font-bold text-slate-950 shadow-xl">
              {user?.name?.[0]?.toUpperCase()}
            </div>

            <h2 className="mt-4 text-lg font-semibold">{user?.name}</h2>
            <p className="text-xs text-slate-400 mt-1">
              {user?.email}
            </p>

            {/* BUTTONS */}
            <div className="mt-4 flex gap-3">
              <button
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition"
                onClick={() => {
                  setIsEditing(false);
                  openAndAutoNav();
                }}
              >
                Home
              </button>

              {!isEditing ? (
                <button
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 rounded-lg text-sm transition"
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </button>
              ) : (
                <button
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
              )}
            </div>

            {/* STATS */}
            <div className="mt-6 w-full space-y-3 text-sm">
              <div className="flex justify-between bg-white/5 p-3 rounded-lg border border-white/10">
                <span className="text-slate-300">Member since</span>
                <span className="text-gray-200">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : "-"}
                </span>
              </div>

              <div className="flex justify-between bg-white/5 p-3 rounded-lg border border-white/10">
                <span className="text-slate-300">Plan</span>
                <span className="text-sky-300">
                  {user?.subscription || "Free"}
                </span>
              </div>

              <div className="flex justify-between bg-white/5 p-3 rounded-lg border border-white/10">
                <span className="text-slate-300">Country</span>
                <span className="text-gray-200">
                  {user?.country || "-"}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="md:col-span-2 p-6 bg-white/5 border border-white/10 rounded-2xl shadow-xl shadow-black/40">
            <h2 className="text-xl font-bold">Your Profile</h2>
            <p className="text-gray-400 text-sm">
              Manage how your MARCO account looks.
            </p>

            {/* EDIT MODE */}
            {isEditing ? (
              <form
                onSubmit={handleSubmit}
                className="mt-4 grid gap-4 text-sm"
              >
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  className="p-3 bg-black/20 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/70"
                />

                <input
                  name="email"
                  value={formData.email}
                  disabled
                  className="p-3 bg-black/20 border border-white/10 rounded-lg opacity-60 cursor-not-allowed text-slate-400"
                />

                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone Number"
                  className="p-3 bg-black/20 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/70"
                />

                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="p-3 bg-black/20 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/70"
                >
                  <option value="">Select Country</option>
                  <option>India</option>
                  <option>United States</option>
                  <option>Canada</option>
                  <option>United Kingdom</option>
                  <option>Australia</option>
                </select>

                <textarea
                  name="bio"
                  rows="4"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Write something about yourself..."
                  className="p-3 bg-black/20 border border-white/10 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-sky-500/70"
                />

                <div className="flex gap-3 mt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-semibold transition"
                  >
                    Save changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              /* VIEW MODE */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-sm">
                <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                  <p className="text-gray-400 text-xs">Full Name</p>
                  <p className="font-semibold mt-1">{user?.name}</p>
                </div>

                <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                  <p className="text-gray-400 text-xs">Email</p>
                  <p className="font-semibold mt-1 break-all">
                    {user?.email}
                  </p>
                </div>

                <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                  <p className="text-gray-400 text-xs">Phone</p>
                  <p className="font-semibold mt-1">
                    {user?.phone || "Not provided"}
                  </p>
                </div>

                <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                  <p className="text-gray-400 text-xs">Country</p>
                  <p className="font-semibold mt-1">
                    {user?.country || "Not set"}
                  </p>
                </div>

                <div className="sm:col-span-2 bg-white/5 p-4 rounded-lg border border-white/10">
                  <p className="text-gray-400 text-xs">About</p>
                  <p className="font-semibold mt-1">
                    {user?.bio || "No bio available"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full border-t border-white/10 bg-black/40 text-[11px] text-slate-400 text-center py-3">
        © {new Date().getFullYear()} MARCO · Made for music & languages.
      </footer>
    </div>
  );
}

/* -------------- Marco animated logo -------------- */
function MarcoLogo({ size = 40 }) {
  const dim = size;
  const accentA = "#8b5cf6";
  const accentB = "#22d3ee";

  return (
    <div className="flex items-center gap-2">
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 64 64"
        aria-label="Marco logo"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id="mgrad-profile" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accentA} />
            <stop offset="100%" stopColor={accentB} />
          </linearGradient>
        </defs>

        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke="rgba(226,232,240,.95)"
          strokeWidth="1.5"
          opacity="0.98"
        />
        <ellipse
          cx="32"
          cy="32"
          rx="28"
          ry="10"
          fill="none"
          stroke="url(#mgrad-profile)"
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
          stroke="url(#mgrad-profile)"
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
            fill="url(#mgrad-profile)"
            style={{
              transformOrigin: `${b.x + 2}px 32px`,
              animation: `barPulse 1.6s ease-in-out ${b.d}s infinite`,
            }}
          />
        ))}
      </svg>
      <span className="text-sm font-bold tracking-[0.18em] text-slate-100">
        MARCO
      </span>
    </div>
  );
}

/* -------------- small CSS for logo animation -------------- */
const globalCSS = `
@keyframes logoSpin { 
  from { transform: rotate(0deg); } 
  to { transform: rotate(360deg); } 
}
@keyframes barPulse { 
  0%,100%{transform:scaleY(.85);opacity:.9} 
  50%{transform:scaleY(1.25);opacity:1} 
}
`;
