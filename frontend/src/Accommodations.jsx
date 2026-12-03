import { useState } from "react";

const FALLBACK_STAY_IMG =
  "https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=900";

function Accommodations({
  accommodations = [],
  selectedStay,
  onSelectStay,
  isLoadingMapStays = false,
  onRefreshMapStays,
}) {
  const [stayType, setStayType] = useState("All");
  const [staySearch, setStaySearch] = useState("");
  const [maxPrice, setMaxPrice] = useState(60000);
  const [visibleCount, setVisibleCount] = useState(18);

  const filteredStays = accommodations.filter((stay) => {
    const matchesType =
      stayType === "All" ||
      stay.type?.toLowerCase() === stayType.toLowerCase();
    const matchesPrice = (stay.pricePerNight || 0) <= maxPrice;
    const matchesQuery =
      staySearch.trim() === "" ||
      stay.name?.toLowerCase().includes(staySearch.toLowerCase()) ||
      stay.location?.toLowerCase().includes(staySearch.toLowerCase());
    return matchesType && matchesPrice && matchesQuery;
  });

  const shownStays = filteredStays.slice(0, visibleCount);

  return (
    <section className="stays-section" id="stays">
      <div className="section-top">
        <div>
          <span className="section-label">
            02 • LIVE MAP ACCOMMODATIONS • GALLE DISTRICT
          </span>
          <h2>Galle Hotels, Cabanas & Guesthouses</h2>
          <p>
            All Hotels, Cabanas, Villas, and Guesthouses loaded directly from
            Galle OpenStreetMap live data & database with full details.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span className="destination-count">
            {isLoadingMapStays
              ? "Loading Map Stays..."
              : `${filteredStays.length} Stays Loaded`}
          </span>
          {onRefreshMapStays && (
            <button
              type="button"
              className="category"
              onClick={onRefreshMapStays}
              disabled={isLoadingMapStays}
              title="Reload live hotels & cabanas from Galle Map"
            >
              {isLoadingMapStays ? "⏳ Syncing..." : "🔄 Sync Map"}
            </button>
          )}
        </div>
      </div>

      <div
        className="category-list"
        style={{ alignItems: "center", flexWrap: "wrap", gap: "10px" }}
      >
        {["All", "Hotel", "Cabana", "Guesthouse", "Villa"].map((type) => (
          <button
            key={type}
            type="button"
            className={stayType === type ? "category active-category" : "category"}
            onClick={() => {
              setStayType(type);
              setVisibleCount(18);
            }}
          >
            {type === "All" ? `🏨 All (${accommodations.length})` : `${type}s`}
          </button>
        ))}

        <input
          type="text"
          placeholder="Filter stay by name or area (e.g. Unawatuna, Fort, Hikkaduwa)..."
          value={staySearch}
          onChange={(e) => {
            setStaySearch(e.target.value);
            setVisibleCount(18);
          }}
          style={{
            padding: "8px 14px",
            borderRadius: "999px",
            border: "1px solid rgba(148, 163, 184, 0.35)",
            background: "rgba(15, 23, 42, 0.06)",
            color: "inherit",
            minWidth: "240px",
          }}
        />

        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <label style={{ fontSize: "0.88rem", fontWeight: 600 }}>
            Max / Night: LKR {maxPrice.toLocaleString()}
          </label>
          <input
            type="range"
            min="3500"
            max="60000"
            step="1000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="destination-grid">
        {shownStays.map((stay) => {
          const isSelected = selectedStay?.id === stay.id;
          return (
            <article
              className={`destination-card ${
                isSelected ? "selected-stay-card" : ""
              }`}
              key={stay.id}
            >
              <div className="card-image">
                <img
                  src={stay.image || FALLBACK_STAY_IMG}
                  alt={stay.name}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = FALLBACK_STAY_IMG;
                  }}
                />
                <span className="place-category">
                  {stay.isMapLive ? `🗺️ ${stay.type}` : `🏨 ${stay.type}`}
                </span>
                <span className="card-duration-tag">
                  {stay.rating || "4.6 ★"}
                </span>
              </div>

              <div className="card-content">
                <span className="place-location">📍 {stay.location}</span>
                <h3>{stay.name}</h3>
                <p>{stay.description}</p>

                <div
                  style={{
                    fontSize: "0.8rem",
                    opacity: 0.85,
                    margin: "6px 0",
                    display: "flex",
                    flexDirection: "column",
                    gap: "3px",
                  }}
                >
                  {stay.phone && <span>📞 {stay.phone}</span>}
                  {stay.website && (
                    <a
                      href={
                        stay.website.startsWith("http")
                          ? stay.website
                          : `https://${stay.website}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#38bdf8", textDecoration: "underline" }}
                    >
                      🌐 Official Website
                    </a>
                  )}
                  {stay.lat && stay.lng && (
                    <span>
                      🧭 GPS: {Number(stay.lat).toFixed(4)},{" "}
                      {Number(stay.lng).toFixed(4)}
                    </span>
                  )}
                </div>

                {stay.amenities && stay.amenities.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "6px",
                      margin: "8px 0",
                    }}
                  >
                    {stay.amenities.slice(0, 4).map((am, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: "0.75rem",
                          padding: "3px 8px",
                          borderRadius: "999px",
                          background: "rgba(14, 165, 233, 0.14)",
                          color: "#38bdf8",
                        }}
                      >
                        ✓ {am}
                      </span>
                    ))}
                  </div>
                )}

                <div
                  className="card-action-row"
                  style={{ marginTop: "12px", alignItems: "center" }}
                >
                  <strong style={{ fontSize: "0.95rem", color: "#0ea5e9" }}>
                    {stay.priceDisplay}
                  </strong>
                  <button
                    type="button"
                    className={isSelected ? "remove-stop-btn" : "details-btn"}
                    onClick={() => onSelectStay(isSelected ? null : stay)}
                  >
                    {isSelected ? "✓ Selected (Remove)" : "+ Select Stay"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {visibleCount < filteredStays.length && (
        <div style={{ textAlign: "center", marginTop: "24px" }}>
          <button
            type="button"
            className="generate-btn"
            style={{ width: "auto", padding: "12px 28px" }}
            onClick={() => setVisibleCount((prev) => prev + 18)}
          >
            Load More Galle Stays ({filteredStays.length - visibleCount}{" "}
            remaining)
          </button>
        </div>
      )}
    </section>
  );
}

export default Accommodations;