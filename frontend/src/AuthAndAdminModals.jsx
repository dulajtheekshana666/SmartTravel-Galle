import { useState } from "react";

export function AuthModal({ isOpen, onClose, onAuthSuccess, apiBase }) {
  const [isRegister, setIsRegister] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const resetStates = () => {
    setOtpStep(false);
    setOtp("");
    setError("");
    setInfoMsg("");
  };

  const handleSendOtpOrLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfoMsg("");
    try {
      if (isRegister) {
        const res = await fetch(`${apiBase}/auth/send-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to send verification code");
        setOtpStep(true);
        setInfoMsg(data.message || `We sent a 6-digit code to ${email}`);
      } else {
        const res = await fetch(`${apiBase}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Invalid credentials");
        onAuthSuccess(data);
        onClose();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${apiBase}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      resetStates();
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
          <h3 style={{ margin: 0 }}>
            {otpStep
              ? "📧 Verify Your Email"
              : isRegister
              ? "Create SmartTravel Account"
              : "Welcome Back"}
          </h3>
          <button
            onClick={() => {
              resetStates();
              onClose();
            }}
            style={closeBtnStyle}
          >
            ✕
          </button>
        </div>

        {error && <div style={errorBannerStyle}>⚠️ {error}</div>}
        {infoMsg && <div style={infoBannerStyle}>📩 {infoMsg}</div>}

        {otpStep ? (
          <form onSubmit={handleVerifyOtp} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <p style={{ fontSize: "0.85rem", color: "#475569", margin: 0 }}>
              Enter the 6-digit verification code sent to <strong>{email}</strong>:
            </p>
            <input
              type="text"
              maxLength={6}
              placeholder="Enter 6-digit code (e.g. 482910)"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              style={{
                ...inputStyle,
                textAlign: "center",
                fontSize: "1.3rem",
                letterSpacing: "6px",
                fontWeight: "bold",
              }}
            />
            <button type="submit" className="generate-btn" disabled={loading}>
              {loading ? "Verifying Code..." : "✅ Verify & Create Account"}
            </button>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <button
                type="button"
                onClick={resetStates}
                style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}
              >
                ← Change Email
              </button>
              <button
                type="button"
                onClick={handleSendOtpOrLogin}
                disabled={loading}
                style={{ background: "none", border: "none", color: "#0284c7", fontWeight: "bold", cursor: "pointer" }}
              >
                Resend Code
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSendOtpOrLogin} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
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
              placeholder="Real Email Address (we will send a code)"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
            />
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
            <button type="submit" className="generate-btn" disabled={loading}>
              {loading
                ? "Please wait..."
                : isRegister
                ? "Send Verification Code →"
                : "Sign In"}
            </button>
          </form>
        )}

        {!otpStep && (
          <p style={{ marginTop: "14px", fontSize: "0.9rem", textAlign: "center" }}>
            {isRegister ? "Already have an account?" : "New to SmartTravel?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                resetStates();
              }}
              style={{ background: "none", border: "none", color: "#0284c7", fontWeight: "bold", cursor: "pointer" }}
            >
              {isRegister ? "Sign In" : "Create Account"}
            </button>
          </p>
        )}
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
      if (!res.ok) throw new Error(data.error || "Booking failed");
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
  const [activeTab, setActiveTab] = useState("analytics");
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

  const confirmedRevenue = bookings
    .filter((b) => b.status === "Confirmed")
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const categoryCounts = destinations.reduce((acc, d) => {
    acc[d.category] = (acc[d.category] || 0) + 1;
    return acc;
  }, {});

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
      <div style={{ ...modalBoxStyle, maxWidth: "820px", maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h3 style={{ margin: 0 }}>🛡️ SmartTravel Admin Control & Analytics Panel</h3>
          <button onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        <div style={{ display: "flex", gap: "8px", marginBottom: "18px", flexWrap: "wrap" }}>
          <button
            className={activeTab === "analytics" ? "category active-category" : "category"}
            onClick={() => setActiveTab("analytics")}
          >
            📊 System Analytics
          </button>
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

        {activeTab === "analytics" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px", marginBottom: "20px" }}>
              <div style={kpiCardStyle}>
                <small>📍 DB Destinations</small>
                <h2 style={{ margin: "6px 0 0", color: "#0284c7" }}>{destinations.length}</h2>
              </div>
              <div style={kpiCardStyle}>
                <small>🏨 Partner Stays</small>
                <h2 style={{ margin: "6px 0 0", color: "#7c3aed" }}>{accommodations?.length || 0}</h2>
              </div>
              <div style={kpiCardStyle}>
                <small>📅 Total Bookings</small>
                <h2 style={{ margin: "6px 0 0", color: "#d97706" }}>{bookings.length}</h2>
              </div>
              <div style={kpiCardStyle}>
                <small>💰 Confirmed Revenue</small>
                <h2 style={{ margin: "6px 0 0", color: "#16a34a", fontSize: "1.2rem" }}>
                  LKR {confirmedRevenue.toLocaleString()}
                </h2>
              </div>
            </div>

            <h4 style={{ marginBottom: "10px" }}>🗂️ Destination Distribution by Category</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {Object.entries(categoryCounts).map(([cat, count]) => {
                const pct = Math.round((count / Math.max(1, destinations.length)) * 100);
                return (
                  <div key={cat}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "4px" }}>
                      <strong>{cat}</strong>
                      <span>{count} places ({pct}%)</span>
                    </div>
                    <div style={{ height: "8px", borderRadius: "99px", background: "#e2e8f0", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: "#0284c7" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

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

const infoBannerStyle = {
  padding: "10px",
  borderRadius: "8px",
  backgroundColor: "#e0f2fe",
  color: "#0369a1",
  fontSize: "0.85rem",
  marginBottom: "12px",
};

const kpiCardStyle = {
  padding: "14px",
  borderRadius: "12px",
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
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