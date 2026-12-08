import { useState, useEffect, useCallback } from "react";

const FALLBACK_GALLERY = [
  "https://commons.wikimedia.org/wiki/Special:FilePath/Gallefort%20Aerial%20view.jpg?width=900",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Galle%20Lighthouse%201.jpg?width=900",
  "https://commons.wikimedia.org/wiki/Special:FilePath/The%20Turquoise%20Beach%20-%20Unawatuna.jpg?width=900",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Groote%20Kerk%20Galle.jpg?width=900",
];

function AttractionDetails({ place, onBack, onAddToTrip, user, apiBase, onOpenAuth }) {
  const [galleryPhotos, setGalleryPhotos] = useState(
    place?.image ? [place.image] : [FALLBACK_GALLERY[0]]
  );
  const [activePhoto, setActivePhoto] = useState(
    place?.image || FALLBACK_GALLERY[0]
  );
  const [loadingPhotos, setLoadingPhotos] = useState(false);

  // Reviews & Star Rating State
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const resolvedApi =
    apiBase || import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const placeKey = String(place?.id || place?._id || place?.name || "");

  const loadReviews = useCallback(async () => {
    if (!placeKey) return;
    try {
      const res = await fetch(
        `${resolvedApi}/reviews/${encodeURIComponent(placeKey)}`
      );
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
        setAverageRating(data.averageRating || 0);
      }
    } catch {
      // Ignore network errors if offline
    }
  }, [placeKey, resolvedApi]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!place?.name) return;

    const initial = place.image ? [place.image] : [];
    setGalleryPhotos(initial);
    setActivePhoto(place.image || FALLBACK_GALLERY[0]);

    async function fetchMoreRealPhotos() {
      setLoadingPhotos(true);
      try {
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

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user?.token) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    if (!commentInput.trim()) {
      setReviewError("Please write a short review before submitting.");
      return;
    }

    setSubmittingReview(true);
    setReviewError("");
    try {
      const res = await fetch(`${resolvedApi}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          placeId: placeKey,
          placeName: place.name,
          rating: ratingInput,
          comment: commentInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post review");

      setCommentInput("");
      await loadReviews();
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!user?.token) return;
    try {
      const res = await fetch(`${resolvedApi}/reviews/${reviewId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (res.ok) {
        await loadReviews();
      }
    } catch {
      // Ignore
    }
  };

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

      {/* Main Details Card (Responsive Grid) */}
      <div
        className="destination-card details-main-grid"
        style={{
          padding: "20px",
          alignItems: "start",
        }}
      >
        {/* Left: Main Active Photo + Thumbnail Strip */}
        <div>
          <div
            className="details-main-photo"
            style={{
              width: "100%",
              height: "360px",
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
                gap: "8px",
              }}
            >
              {galleryPhotos.map((imgUrl, idx) => (
                <div
                  key={idx}
                  onClick={() => setActivePhoto(imgUrl)}
                  style={{
                    height: "68px",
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
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <span className="place-location">📍 {place.location}</span>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: "999px",
                background: "rgba(250, 204, 21, 0.16)",
                color: "#eab308",
                fontWeight: "bold",
                fontSize: "0.9rem",
              }}
            >
              ★ {reviews.length > 0 ? `${averageRating} / 5.0` : "New"} ({reviews.length} Reviews)
            </span>
          </div>

          <h1 style={{ fontSize: "1.8rem", margin: 0 }}>{place.name}</h1>
          <p style={{ lineHeight: 1.7, opacity: 0.9 }}>{place.description}</p>

          <div
            className="details-stats-grid"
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
          <div className="card-action-row" style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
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

      {/* Verified Traveller Reviews & Ratings Section */}
      <div
        className="destination-card"
        style={{ marginTop: "28px", padding: "20px" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "18px",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "1.35rem" }}>⭐ Verified Traveller Reviews & Ratings</h2>
            <small style={{ opacity: 0.8 }}>
              Share your experience at {place.name} to help fellow travellers in Galle.
            </small>
          </div>
          <div style={{ fontSize: "1rem", fontWeight: "bold", color: "#eab308" }}>
            {reviews.length > 0
              ? `Average: ${averageRating} ★ (${reviews.length} verified)`
              : "No reviews yet — be the first!"}
          </div>
        </div>

        {/* Write a Review Form */}
        {user ? (
          <form
            onSubmit={handleReviewSubmit}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              padding: "16px",
              borderRadius: "12px",
              background: "rgba(14, 165, 233, 0.08)",
              border: "1px solid rgba(56, 189, 248, 0.25)",
              marginBottom: "22px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <strong>Your Rating:</strong>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingInput(star)}
                  style={{
                    fontSize: "1.4rem",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: star <= ratingInput ? "#eab308" : "#94a3b8",
                  }}
                  title={`${star} Star${star > 1 ? "s" : ""}`}
                >
                  ★
                </button>
              ))}
              <small>({ratingInput} / 5)</small>
            </div>

            <textarea
              rows="3"
              placeholder={`What did you love about ${place.name}? (e.g., best time to visit, sunset view, entry tips...)`}
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "10px",
                border: "1px solid rgba(148, 163, 184, 0.35)",
                fontFamily: "inherit",
                boxSizing: "border-box",
              }}
            />

            {reviewError && (
              <small style={{ color: "#ef4444" }}>{reviewError}</small>
            )}

            <div>
              <button
                type="submit"
                className="generate-btn"
                style={{ width: "auto", padding: "10px 22px" }}
                disabled={submittingReview}
              >
                {submittingReview ? "Posting Review..." : "Post Verified Review"}
              </button>
            </div>
          </form>
        ) : (
          <div
            style={{
              padding: "14px 18px",
              borderRadius: "12px",
              background: "rgba(148, 163, 184, 0.12)",
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <span>🔐 Sign in with your SmartTravel account to rate and review this place.</span>
            {onOpenAuth && (
              <button type="button" className="details-btn" onClick={onOpenAuth}>
                Sign In to Review
              </button>
            )}
          </div>
        )}

        {/* Reviews List */}
        {reviews.length > 0 && (
          <div style={{ display: "grid", gap: "12px" }}>
            {reviews.map((rev) => (
              <div
                key={rev._id}
                style={{
                  padding: "14px 16px",
                  borderRadius: "12px",
                  background: "rgba(148, 163, 184, 0.08)",
                  border: "1px solid rgba(148, 163, 184, 0.2)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "6px",
                    marginBottom: "6px",
                  }}
                >
                  <div>
                    <strong>👤 {rev.userName}</strong>{" "}
                    <span style={{ color: "#eab308", marginLeft: "6px" }}>
                      {"★".repeat(rev.rating)}
                      {"☆".repeat(5 - rev.rating)}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <small style={{ opacity: 0.7 }}>
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </small>
                    {(user?._id === rev.user || user?.role === "admin") && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev._id)}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "#ef4444",
                          cursor: "pointer",
                          fontSize: "0.85rem",
                        }}
                        title="Delete review"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                <p style={{ margin: 0, lineHeight: 1.5 }}>{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default AttractionDetails;