import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, updateProfile } from "./auth";
import { toast } from "react-toastify";      // <-- ADDED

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
          toast.error(data.error);            // <-- TOAST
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
        toast.error("Failed to load profile!"); // <-- TOAST
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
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
        toast.error(data.error);               // <-- TOAST
        return;
      }

      setUser(data);
      toast.success("Profile updated!");       // <-- TOAST
      setIsEditing(false);

    } catch {
      toast.error("Failed to update profile!"); // <-- TOAST
    }
  };

  /* ---------------- LOADING ---------------- */
  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-screen text-white">
        Loading profile...
      </div>
    );

  /* ---------------- ERROR ---------------- */
  if (!user)
    return (
      <div className="flex items-center justify-center min-h-screen text-white">
        Error loading profile
      </div>
    );

  /* ---------------- MAIN UI ---------------- */
  return (
    <div className="min-h-screen bg-[#030712] text-white p-6 flex justify-center items-center">
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* LEFT PANEL */}
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl flex flex-col items-center">
          <div className="w-28 h-28 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 flex items-center justify-center text-4xl font-bold text-black shadow-xl">
            {user?.name?.[0]?.toUpperCase()}
          </div>

          <h2 className="mt-4 text-lg font-semibold">{user?.name}</h2>

          {/* BUTTONS */}
          <div className="mt-4 flex gap-3">
            <button
              className="px-4 py-2 bg-gray-600 rounded-lg"
              onClick={() => {
                setIsEditing(false);
                openAndAutoNav();
              }}
            >
              Back to Home
            </button>

            {!isEditing ? (
              <button
                className="px-4 py-2 bg-blue-600 rounded-lg"
                onClick={() => setIsEditing(true)}
              >
                Edit
              </button>
            ) : (
              <button
                className="px-4 py-2 bg-gray-700 rounded-lg"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            )}
          </div>

          {/* STATS */}
          <div className="mt-6 w-full space-y-3">
            <div className="flex justify-between bg-white/5 p-3 rounded-lg border border-white/10">
              <span>Member</span>
              <span className="text-gray-300">
                {new Date(user?.createdAt).toLocaleDateString()}
              </span>
            </div>

            <div className="flex justify-between bg-white/5 p-3 rounded-lg border border-white/10">
              <span>Plan</span>
              <span className="text-gray-300">
                {user?.subscription || "Free"}
              </span>
            </div>

            <div className="flex justify-between bg-white/5 p-3 rounded-lg border border-white/10">
              <span>Country</span>
              <span className="text-gray-300">{user?.country || "-"}</span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="md:col-span-2 p-6 bg-white/5 border border-white/10 rounded-2xl">
          <h2 className="text-xl font-bold">Your Profile</h2>
          <p className="text-gray-400 text-sm">Manage your account details</p>

          {/* EDIT MODE */}
          {isEditing ? (
            <form onSubmit={handleSubmit} className="mt-4 grid gap-4">

              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Full Name"
                className="p-3 bg-black/20 border border-white/10 rounded-lg"
              />

              <input
                name="email"
                value={formData.email}
                disabled
                className="p-3 bg-black/20 border border-white/10 rounded-lg opacity-50"
              />

              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 555 000 0000"
                className="p-3 bg-black/20 border border-white/10 rounded-lg"
              />

              <select
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="p-3 bg-black/20 border border-white/10 rounded-lg"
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
                placeholder="Write something..."
                className="p-3 bg-black/20 border border-white/10 rounded-lg"
              />

              <div className="flex gap-3 mt-2">
                <button className="px-4 py-2 bg-green-600 rounded-lg">Save</button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-gray-700 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>

          ) : (
            /* VIEW MODE */
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                <p className="text-gray-400 text-sm">Full Name</p>
                <p className="font-semibold mt-1">{user?.name}</p>
              </div>

              <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                <p className="text-gray-400 text-sm">Email</p>
                <p className="font-semibold mt-1">{user?.email}</p>
              </div>

              <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                <p className="text-gray-400 text-sm">Phone</p>
                <p className="font-semibold mt-1">{user?.phone || "Not provided"}</p>
              </div>

              <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                <p className="text-gray-400 text-sm">Country</p>
                <p className="font-semibold mt-1">{user?.country}</p>
              </div>

              <div className="col-span-2 bg-white/5 p-4 rounded-lg border border-white/10">
                <p className="text-gray-400 text-sm">About</p>
                <p className="font-semibold mt-1">
                  {user?.bio || "No bio available"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
