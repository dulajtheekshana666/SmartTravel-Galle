import { useState, useEffect } from "react";

const FALLBACK_HERO_IMG =
  "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Galle_Fort_lighthouse.jpg/1280px-Galle_Fort_lighthouse.jpg";

function HeroSlider({ destinations = [], onExplorePlace, onAddToTrip }) {
  const featured = destinations.slice(0, 6);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-play slider every 4 seconds
  useEffect(() => {
    if (featured.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featured.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [featured.length, isPaused]);

  // Reset index safely if destinations array updates from MongoDB
  useEffect(() => {
    if (currentIndex >= featured.length && featured.length > 0) {
      setCurrentIndex(0);
    }
  }, [featured.length, currentIndex]);

  if (featured.length === 0) return null;

  const activePlace = featured[currentIndex] || featured[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + featured.length) % featured.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featured.length);
  };

  return (
    <header
      className="hero-slider"
      id="home"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Image */}
      <div className="hero-bg-wrapper">
        <img
          key={activePlace.id || activePlace.name}
          src={activePlace.image || FALLBACK_HERO_IMG}
          alt={activePlace.name}
          className="hero-bg-img"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = FALLBACK_HERO_IMG;
          }}
        />
        <div className="hero-overlay"></div>
      </div>

      {/* Main Content */}
      <div className="hero-content-grid">
        <div className="hero-text-box">
          <span className="hero-badge">
            🇱🇰 GALLE DISTRICT PILOT • {activePlace.category?.toUpperCase()}
          </span>
          <h1>{activePlace.name}</h1>
          <p className="hero-loc">📍 {activePlace.location}</p>
          <p className="hero-desc">{activePlace.description}</p>

          <div className="hero-meta-pills">
            <span>⏱️ {activePlace.duration}</span>
            <span>🎟️ {activePlace.fee}</span>
          </div>

          <div className="hero-cta-row">
            <button
              type="button"
              className="hero-primary-btn"
              onClick={() => onExplorePlace(activePlace)}
            >
              Explore Details →
            </button>
            <button
              type="button"
              className="hero-secondary-btn"
              onClick={() => onAddToTrip(activePlace)}
            >
              + Add to Itinerary
            </button>
          </div>
        </div>

        {/* Right Side Mini Preview Cards (Clickable & Auto-Highlighted) */}
        <div className="hero-cards-column">
          <div className="hero-slider-controls">
            <button type="button" onClick={handlePrev} aria-label="Previous">
              ←
            </button>
            <span>
              0{currentIndex + 1} / 0{featured.length}
            </span>
            <button type="button" onClick={handleNext} aria-label="Next">
              →
            </button>
          </div>

          <div className="hero-mini-cards">
            {featured.map((place, idx) => (
              <div
                key={place.id || idx}
                className={`hero-mini-card ${
                  idx === currentIndex ? "active-slide-card" : ""
                }`}
                onClick={() => setCurrentIndex(idx)}
                style={{ cursor: "pointer" }}
              >
                <img
                  src={place.image || FALLBACK_HERO_IMG}
                  alt={place.name}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = FALLBACK_HERO_IMG;
                  }}
                />
                <div className="mini-card-info">
                  <small>{place.category}</small>
                  <h4>{place.name}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Progress Dots */}
      <div className="hero-dots">
        {featured.map((_, idx) => (
          <button
            key={idx}
            type="button"
            className={`hero-dot ${idx === currentIndex ? "active" : ""}`}
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </header>
  );
}

export default HeroSlider;