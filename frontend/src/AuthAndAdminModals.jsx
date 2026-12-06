import { useState } from "react";

export function AuthModal({ isOpen, onClose, onAuthSuccess, apiBase }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const body = isRegister ? { name, email, password } : { email, password };
      const res = await fetch(`${apiBase}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");
      onAuthSuccess(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={overlayStyle}>
      <div style={modalBoxStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h3 style={{ margin: 0 }}>{isRegister ? "Create SmartTravel Account" : "Welcome Back"}</h3>
          <button onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        {error && <div style={errorBannerStyle}>⚠️ {error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {isRegister && (
            <input
              type="text"
              placeholder="Full Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
            />
          )}
          <input
            type="email"
            placeholder="Email Address (e.g. admin@smarttravel.lk)"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />
          <button type="submit" className="generate-btn" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Register Account" : "Sign In"}
          </button>
        </form>

        <p style={{ marginTop: "14px", fontSize: "0.9rem", textAlign: "center" }}>
          {isRegister ? "Already have an account?" : "New to SmartTravel?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            style={{ background: "none", border: "none", color: "#0284c7", fontWeight: "bold", cursor: "pointer" }}
          >
            {isRegister ? "Sign In" : "Create Account"}
          </button>
        </p>
      </div>
    </div>
  );
}

export function BookingModal({ stay, user, onClose, onBookingCreated, apiBase }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!stay) return null;

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 1;
    const diff = (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24);
    return diff > 0 ? diff : 1;
  };

  const nights = calculateNights();
  const totalPrice = (stay.pricePerNight || 15000) * nights;

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("Please log in first to request a booking.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${apiBase}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          accommodation: stay._id || stay.id,
          checkIn,
          checkOut,
          guests: Number(guests),
          totalPrice,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed (Note: Only DB-verified stays can be booked)");
      onBookingCreated(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={overlayStyle}>
      <div style={modalBoxStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <h3 style={{ margin: 0 }}>🏨 Reserve {stay.name}</h3>
          <button onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>
        <p style={{ fontSize: "0.85rem", opacity: 0.8, marginBottom: "14px" }}>
          📍 {stay.location} • {stay.priceDisplay}
        </p>

        {error && <div style={errorBannerStyle}>⚠️ {error}</div>}

        <form onSubmit={handleBook} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <label style={{ fontSize: "0.85rem" }}>
            Check-In Date:
            <input type="date" required value={checkIn} onChange={(e) => setCheckIn(e.target.value)} style={inputStyle} />
          </label>
          <label style={{ fontSize: "0.85rem" }}>
            Check-Out Date:
            <input type="date" required value={checkOut} onChange={(e) => setCheckOut(e.target.value)} style={inputStyle} />
          </label>
          <label style={{ fontSize: "0.85rem" }}>
            Number of Guests:
            <input type="number" min="1" max="10" value={guests} onChange={(e) => setGuests(e.target.value)} style={inputStyle} />
          </label>

          <div style={{ padding: "10px", borderRadius: "8px", background: "rgba(2, 132, 199, 0.1)", fontWeight: "bold" }}>
            Estimated Total ({nights} {nights === 1 ? "night" : "nights"}): LKR {totalPrice.toLocaleString()}
          </div>

          <button type="submit" className="generate-btn" disabled={loading}>
            {loading ? "Submitting Request..." : "Confirm Booking Request"}
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminDashboardModal({
  isOpen,
  onClose,
  user,
  apiBase,
  destinations,
  accommodations,
  bookings,
  onDataUpdated,
  showToast,
}) {
  const [activeTab, setActiveTab] = useState("bookings");
  const [placeForm, setPlaceForm] = useState({
    name: "",
    category: "Historical",
    location: "Galle",
    description: "",
    duration: "1.5 hours",
    fee: "Free",
    lat: 6.0267,
    lng: 80.217,
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Gallefort%20Aerial%20view.jpg?width=900",
  });

  if (!isOpen || user?.role !== "admin") return null;

  const handleAddPlace = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${apiBase}/destinations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          ...placeForm,
          lat: Number(placeForm.lat),
          lng: Number(placeForm.lng),
        }),
      });
      if (!res.ok) throw new Error("Failed to add destination");
      showToast("✅ New destination added to MongoDB!", "success");
      setPlaceForm({ ...placeForm, name: "", description: "" });
      onDataUpdated();
    } catch (err) {
      showToast(`❌ ${err.message}`, "info");
    }
  };

  const handleDeletePlace = async (id) => {
    if (!confirm("Delete this destination permanently?")) return;
    try {
      const res = await fetch(`${apiBase}/destinations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (res.ok) {
        showToast("🗑️ Destination deleted", "info");
        onDataUpdated();
      }
    } catch {
      showToast("❌ Could not delete", "info");
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      const res = await fetch(`${apiBase}/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        showToast(`✅ Booking marked as ${status}`, "success");
        onDataUpdated();
      }
    } catch {
      showToast("❌ Status update failed", "info");
    }
  };

  return (
    <div style={overlayStyle}>
      <div style={{ ...modalBoxStyle, maxWidth: "780px", maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h3 style={{ margin: 0 }}>🛡️ SmartTravel Admin Control Panel</h3>
          <button onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        <div style={{ display: "flex", gap: "8px", marginBottom: "18px", flexWrap: "wrap" }}>
          <button
            className={activeTab === "bookings" ? "category active-category" : "category"}
            onClick={() => setActiveTab("bookings")}
          >
            📋 Bookings ({bookings.length})
          </button>
          <button
            className={activeTab === "addPlace" ? "category active-category" : "category"}
            onClick={() => setActiveTab("addPlace")}
          >
            ➕ Add Visiting Place
          </button>
          <button
            className={activeTab === "managePlaces" ? "category active-category" : "category"}
            onClick={() => setActiveTab("managePlaces")}
          >
            📍 Manage DB Places ({destinations.length})
          </button>
        </div>

        {activeTab === "bookings" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {bookings.length === 0 ? (
              <p>No booking requests yet.</p>
            ) : (
              bookings.map((b) => (
                <div key={b._id} style={listItemStyle}>
                  <div>
                    <strong>{b.accommodation?.name || "Accommodation"}</strong> —{" "}
                    <span style={{ color: "#0284c7" }}>{b.status}</span>
                    <div style={{ fontSize: "0.85rem", opacity: 0.85 }}>
                      Guest: {b.user?.name} ({b.user?.email}) | {b.checkIn} to {b.checkOut} ({b.guests} guests) | LKR{" "}
                      {b.totalPrice?.toLocaleString()}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      onClick={() => handleBookingStatus(b._id, "Confirmed")}
                      style={{ ...smallBtnStyle, background: "#16a34a" }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleBookingStatus(b._id, "Cancelled")}
                      style={{ ...smallBtnStyle, background: "#dc2626" }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "addPlace" && (
          <form onSubmit={handleAddPlace} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <input
              placeholder="Place Name (e.g. Rumassala Sanctuary)"
              required
              value={placeForm.name}
              onChange={(e) => setPlaceForm({ ...placeForm, name: e.target.value })}
              style={inputStyle}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <select
                value={placeForm.category}
                onChange={(e) => setPlaceForm({ ...placeForm, category: e.target.value })}
                style={inputStyle}
              >
                <option value="Historical">Historical</option>
                <option value="Beach">Beach</option>
                <option value="Cultural">Cultural</option>
                <option value="Nature">Nature</option>
                <option value="Adventure">Adventure</option>
              </select>
              <input
                placeholder="Location (e.g. Unawatuna, Galle)"
                required
                value={placeForm.location}
                onChange={(e) => setPlaceForm({ ...placeForm, location: e.target.value })}
                style={inputStyle}
              />
            </div>
            <textarea
              placeholder="Description"
              required
              rows={3}
              value={placeForm.description}
              onChange={(e) => setPlaceForm({ ...placeForm, description: e.target.value })}
              style={inputStyle}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <input
                type="number"
                step="any"
                placeholder="Latitude (e.g. 6.0123)"
                required
                value={placeForm.lat}
                onChange={(e) => setPlaceForm({ ...placeForm, lat: e.target.value })}
                style={inputStyle}
              />
              <input
                type="number"
                step="any"
                placeholder="Longitude (e.g. 80.2411)"
                required
                value={placeForm.lng}
                onChange={(e) => setPlaceForm({ ...placeForm, lng: e.target.value })}
                style={inputStyle}
              />
            </div>
            <input
              placeholder="Image URL"
              required
              value={placeForm.image}
              onChange={(e) => setPlaceForm({ ...placeForm, image: e.target.value })}
              style={inputStyle}
            />
            <button type="submit" className="generate-btn">Save Place to Database</button>
          </form>
        )}

        {activeTab === "managePlaces" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {destinations.map((d) => (
              <div key={d._id || d.id} style={listItemStyle}>
                <div>
                  <strong>{d.name}</strong> <small>({d.category} • {d.location})</small>
                </div>
                {d._id && (
                  <button
                    onClick={() => handleDeletePlace(d._id)}
                    style={{ ...smallBtnStyle, background: "#dc2626" }}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const overlayStyle = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(15, 23, 42, 0.75)",
  backdropFilter: "blur(6px)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999,
  padding: "16px",
};

const modalBoxStyle = {
  backgroundColor: "#ffffff",
  color: "#0f172a",
  borderRadius: "16px",
  padding: "24px",
  width: "100%",
  maxWidth: "440px",
  boxShadow: "0 20px 45px rgba(0,0,0,0.3)",
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  fontSize: "0.95rem",
  marginTop: "4px",
  boxSizing: "border-box",
};

const closeBtnStyle = {
  background: "none",
  border: "none",
  fontSize: "1.2rem",
  cursor: "pointer",
  color: "#64748b",
};

const errorBannerStyle = {
  padding: "10px",
  borderRadius: "8px",
  backgroundColor: "#fee2e2",
  color: "#b91c1c",
  fontSize: "0.85rem",
  marginBottom: "12px",
};

const listItemStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "10px 12px",
  borderRadius: "10px",
  border: "1px solid #e2e8f0",
  gap: "10px",
};

const smallBtnStyle = {
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  padding: "6px 10px",
  cursor: "pointer",
  fontSize: "0.8rem",
  fontWeight: "600",
};