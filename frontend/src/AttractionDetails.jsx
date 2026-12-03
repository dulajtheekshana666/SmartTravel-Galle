import { useState, useEffect } from "react";

const FALLBACK_GALLERY = [
  "https://commons.wikimedia.org/wiki/Special:FilePath/Gallefort%20Aerial%20view.jpg?width=900",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Galle%20Lighthouse%201.jpg?width=900",
  "https://commons.wikimedia.org/wiki/Special:FilePath/The%20Turquoise%20Beach%20-%20Unawatuna.jpg?width=900",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Groote%20Kerk%20Galle.jpg?width=900",
];

function AttractionDetails({ place, onBack, onAddToTrip }) {
  const [galleryPhotos, setGalleryPhotos] = useState(
    place?.image ? [place.image] : [FALLBACK_GALLERY[0]]
  );
  const [activePhoto, setActivePhoto] = useState(
    place?.image || FALLBACK_GALLERY[0]
  );
  const [loadingPhotos, setLoadingPhotos] = useState(false);

  useEffect(() => {
    if (!place?.name) return;

    const initial = place.image ? [place.image] : [];
    setGalleryPhotos(initial);
    setActivePhoto(place.image || FALLBACK_GALLERY[0]);

    async function fetchMoreRealPhotos() {
      setLoadingPhotos(true);
      try {
        // Fetch multiple real photos of this exact place from Wikimedia Commons
        const query = `${place.name} ${place.location || "Galle"} Sri Lanka`;
        const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
          query
        )}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json&origin=*`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch gallery");
        const data = await res.json();

        const pages = data.query?.pages ? Object.values(data.query.pages) : [];
        const fetchedUrls = pages
          .map((p) => p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url)
          .filter(
            (u) =>
              u &&
              !u.toLowerCase().endsWith(".svg") &&
              !u.toLowerCase().endsWith(".pdf") &&
              !u.toLowerCase().endsWith(".tif")
          );

        const uniquePhotos = Array.from(
          new Set([...initial, ...fetchedUrls, ...FALLBACK_GALLERY])
        ).slice(0, 8);

        setGalleryPhotos(uniquePhotos);
        if (!place.image && uniquePhotos.length > 0) {
          setActivePhoto(uniquePhotos[0]);
        }
      } catch {
        setGalleryPhotos(
          Array.from(new Set([...initial, ...FALLBACK_GALLERY]))
        );
      } finally {
        setLoadingPhotos(false);
      }
    }

    fetchMoreRealPhotos();
  }, [place]);

  if (!place) return null;

  return (
    <section
      className="details-page-section"
      style={{ padding: "100px 6% 60px", maxWidth: "1200px", margin: "0 auto" }}
    >
      {/* Back Button */}
      <button
        type="button"
        className="category"
        onClick={onBack}
        style={{ marginBottom: "20px", cursor: "pointer" }}
      >
        ← Back to Explore
      </button>

      {/* Main Details Card */}
      <div
        className="destination-card"
        style={{
          display: "grid",
          gridTemplateColumns: "1.15fr 1fr",
          gap: "28px",
          padding: "24px",
          alignItems: "start",
        }}
      >
        {/* Left: Main Active Photo + Thumbnail Strip */}
        <div>
          <div
            style={{
              width: "100%",
              height: "390px",
              borderRadius: "16px",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <img
              src={activePhoto}
              alt={place.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = FALLBACK_GALLERY[0];
              }}
            />
            <span
              className="place-category"
              style={{ position: "absolute", top: "14px", left: "14px" }}
            >
              {place.category}
            </span>
          </div>

          {/* Clickable Real Photo Thumbnails */}
          <div style={{ marginTop: "14px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "8px",
              }}
            >
              <strong style={{ fontSize: "0.9rem" }}>
                📸 Real Photo Gallery ({galleryPhotos.length} Photos)
              </strong>
              {loadingPhotos && (
                <small style={{ color: "#38bdf8" }}>
                  Loading more photos...
                </small>
              )}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "10px",
              }}
            >
              {galleryPhotos.map((imgUrl, idx) => (
                <div
                  key={idx}
                  onClick={() => setActivePhoto(imgUrl)}
                  style={{
                    height: "76px",
                    borderRadius: "10px",
                    overflow: "hidden",
                    cursor: "pointer",
                    border:
                      activePhoto === imgUrl
                        ? "3px solid #38bdf8"
                        : "2px solid transparent",
                    opacity: activePhoto === imgUrl ? 1 : 0.78,
                    transition: "all 0.2s ease",
                  }}
                >
                  <img
                    src={imgUrl}
                    alt={`${place.name} view ${idx + 1}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Complete Place Information */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <span className="place-location">📍 {place.location}</span>
          <h1 style={{ fontSize: "2rem", margin: 0 }}>{place.name}</h1>
          <p style={{ lineHeight: 1.7, opacity: 0.9 }}>{place.description}</p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
              marginTop: "8px",
            }}
          >
            <div className="stat-pill">
              <span className="stat-icon">⏱️</span>
              <div>
                <strong>Recommended Time</strong>
                <small>{place.duration || "1.5 hours"}</small>
              </div>
            </div>

            <div className="stat-pill">
              <span className="stat-icon">🎟️</span>
              <div>
                <strong>Entry / Cost</strong>
                <small>{place.fee || "Free Entry"}</small>
              </div>
            </div>

            {place.lat && place.lng && (
              <div className="stat-pill">
                <span className="stat-icon">🧭</span>
                <div>
                  <strong>GPS Coordinates</strong>
                  <small>
                    {Number(place.lat).toFixed(4)}, {Number(place.lng).toFixed(4)}
                  </small>
                </div>
              </div>
            )}

            <div className="stat-pill">
              <span className="stat-icon">🌦️</span>
              <div>
                <strong>Environment</strong>
                <small>{place.isIndoor ? "Indoor / Rain-Safe" : "Outdoor Scenic"}</small>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
            <button
              type="button"
              className="generate-btn"
              style={{ flex: 1 }}
              onClick={() => onAddToTrip(place)}
            >
              {place.isAccommodation
                ? "+ Select as Trip Stay"
                : "+ Add to My Itinerary"}
            </button>
            <button
              type="button"
              className="details-btn"
              onClick={onBack}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AttractionDetails;