import { useState, useEffect } from "react";

// Haversine formula to calculate distance (km) between two GPS coordinates
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// 2-Opt TSP Route Refinement to minimize total travel distance from Galle Station
function optimizeRoute2Opt(places, startLat = 6.0329, startLng = 80.2168) {
  if (places.length <= 2) return places;
  let route = [...places];

  const routeDist = (arr) => {
    let d = calculateDistance(startLat, startLng, arr[0].lat, arr[0].lng);
    for (let i = 0; i < arr.length - 1; i++) {
      d += calculateDistance(arr[i].lat, arr[i].lng, arr[i + 1].lat, arr[i + 1].lng);
    }
    return d;
  };

  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < route.length - 1; i++) {
      for (let j = i + 1; j < route.length; j++) {
        const candidate = [
          ...route.slice(0, i),
          ...route.slice(i, j + 1).reverse(),
          ...route.slice(j + 1),
        ];
        if (routeDist(candidate) + 0.05 < routeDist(route)) {
          route = candidate;
          improved = true;
        }
      }
    }
  }
  return route;
}

const TRANSPORT_RATES = {
  "PickMe (Tuk / Flex)": { baseFare: 100, perKm: 95, speedKmh: 32, maxPax: 3 },
  "Uber (Tuk / Zip)": { baseFare: 110, perKm: 105, speedKmh: 32, maxPax: 3 },
  "Tuk-Tuk (Meter / Local)": { baseFare: 100, perKm: 120, speedKmh: 30, maxPax: 3 },
  "Car / Van": { baseFare: 250, perKm: 200, speedKmh: 40, maxPax: 6 },
  "Public Bus": { baseFare: 30, perKm: 25, speedKmh: 25, maxPax: 50 },
  Walking: { baseFare: 0, perKm: 0, speedKmh: 5, maxPax: 50 },
};

function TripPlanner({
  destinations,
  customTrip,
  selectedStay,
  onRemoveFromTrip,
  onSelectItinerary,
}) {
  const [budget, setBudget] = useState(25000);
  const [availableHours, setAvailableHours] = useState(6);
  const [travellers, setTravellers] = useState(2);
  const [nights, setNights] = useState(1);
  const [transport, setTransport] = useState("PickMe (Tuk / Flex)");
  const [selectedInterests, setSelectedInterests] = useState([
    "Historical",
    "Beach",
    "Nature",
    "Cultural",
  ]);
  const [weather, setWeather] = useState("Sunny");
  const [liveWeather, setLiveWeather] = useState(null);
  const [itinerary, setItinerary] = useState([]);
  const [budgetSummary, setBudgetSummary] = useState(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  // Fetch Real-Time Galle Weather from Open-Meteo API
  useEffect(() => {
    async function fetchGalleWeather() {
      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=6.0535&longitude=80.2210&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=Asia%2FColombo"
        );
        if (!res.ok) return;
        const data = await res.json();
        const current = data.current;
        if (!current) return;

        // WMO Weather codes >= 51 indicate drizzle, rain, or thunderstorms
        const isRaining = current.precipitation > 0.2 || current.weather_code >= 51;
        setLiveWeather({
          temp: Math.round(current.temperature_2m),
          humidity: current.relative_humidity_2m,
          wind: Math.round(current.wind_speed_10m),
          isRaining,
          condition: isRaining
            ? "Rain / Showers"
            : current.weather_code <= 2
            ? "Clear & Sunny"
            : "Partly Cloudy",
        });

        if (isRaining) {
          setWeather("Rainy");
        }
      } catch {
        // Fallback to manual toggle if offline
      }
    }
    fetchGalleWeather();
  }, []);

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    );
  };

  const buildScheduleAndBudget = (placesList) => {
    const rate = TRANSPORT_RATES[transport];
    let currentLat = 6.0329; // Galle Railway Station / City Center start point
    let currentLng = 80.2168;
    let currentTimeMinutes = 9 * 60; // Start at 9:00 AM
    let totalDistance = 0;
    let totalEntranceFee = 0;
    let totalBaseFares = 0;

    const scheduled = placesList.map((place) => {
      const dist = calculateDistance(currentLat, currentLng, place.lat, place.lng);
      const travelMinutes = Math.max(5, Math.round((dist / rate.speedKmh) * 60));
      currentTimeMinutes += travelMinutes;

      const startHour = Math.floor(currentTimeMinutes / 60);
      const startMin = currentTimeMinutes % 60;
      const visitMinutes = Math.round((place.durationHours || 1.5) * 60);
      currentTimeMinutes += visitMinutes;
      const endHour = Math.floor(currentTimeMinutes / 60);
      const endMin = currentTimeMinutes % 60;

      const formatTime = (h, m) => {
        const period = h >= 12 ? "PM" : "AM";
        const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
        return `${displayH}:${m.toString().padStart(2, "0")} ${period}`;
      };

      totalDistance += dist;
      totalBaseFares += rate.baseFare;
      totalEntranceFee += (place.feeAmount || 0) * travellers;
      currentLat = place.lat;
      currentLng = place.lng;

      return {
        ...place,
        distanceFromPrev: dist.toFixed(1),
        travelMinutes,
        timeSlot: `${formatTime(startHour, startMin)} - ${formatTime(endHour, endMin)}`,
      };
    });

    const vehiclesNeeded =
      transport === "Public Bus" || transport === "Walking"
        ? 1
        : Math.ceil(travellers / rate.maxPax);

    const transportCost =
      transport === "Public Bus"
        ? Math.round((totalBaseFares + totalDistance * rate.perKm) * travellers)
        : Math.round((totalBaseFares + totalDistance * rate.perKm) * vehiclesNeeded);

    const foodCost = travellers * 1500;
    const otherCost = travellers * 500;
    const nightlyRate = selectedStay ? Number(selectedStay.pricePerNight) || 0 : 0;
    const stayCost = nightlyRate * nights;
    const totalCost =
      transportCost + totalEntranceFee + foodCost + otherCost + stayCost;

    setItinerary(scheduled);
    setBudgetSummary({
      totalDistance: totalDistance.toFixed(1),
      transportCost,
      entranceCost: totalEntranceFee,
      foodCost,
      otherCost,
      stayCost,
      totalCost,
      withinBudget: totalCost <= budget,
    });
    setHasGenerated(true);
    if (onSelectItinerary) {
      onSelectItinerary(scheduled);
    }
  };

  useEffect(() => {
    if (hasGenerated && itinerary.length > 0) {
      buildScheduleAndBudget(itinerary);
    }
  }, [selectedStay, nights, budget, travellers, transport]);

  const generateSmartItinerary = (e) => {
    e.preventDefault();

    let candidates = destinations.filter((place) =>
      selectedInterests.includes(place.category)
    );

    if (weather === "Rainy") {
      candidates.sort((a, b) => (b.isIndoor ? 1 : 0) - (a.isIndoor ? 1 : 0));
    }

    customTrip.forEach((customPlace) => {
      if (!candidates.some((p) => p.id === customPlace.id)) {
        candidates.unshift(customPlace);
      }
    });

    const selected = [];
    const remaining = [...candidates];
    let currLat = 6.0329;
    let currLng = 80.2168;
    let usedHours = 0;

    while (remaining.length > 0) {
      let nearestIdx = 0;
      let minDist = Infinity;

      remaining.forEach((place, idx) => {
        const d = calculateDistance(currLat, currLng, place.lat, place.lng);
        const weatherBonus = weather === "Rainy" && place.isIndoor ? 0.5 : 1;
        if (d * weatherBonus < minDist) {
          minDist = d * weatherBonus;
          nearestIdx = idx;
        }
      });

      const nextPlace = remaining.splice(nearestIdx, 1)[0];
      const realDist = calculateDistance(currLat, currLng, nextPlace.lat, nextPlace.lng);
      const travelHours = realDist / TRANSPORT_RATES[transport].speedKmh;
      const dur = nextPlace.durationHours || 1.5;

      if (usedHours + dur + travelHours <= availableHours) {
        selected.push(nextPlace);
        usedHours += dur + travelHours;
        currLat = nextPlace.lat;
        currLng = nextPlace.lng;
      }
    }

    // Refine selected stops using 2-Opt TSP algorithm for minimum distance
    const optimizedStops = optimizeRoute2Opt(selected);
    buildScheduleAndBudget(optimizedStops);
  };

  const handleRemoveItem = (id) => {
    const updated = itinerary.filter((item) => item.id !== id);
    buildScheduleAndBudget(updated);
    if (onRemoveFromTrip) {
      onRemoveFromTrip(id);
    }
  };

  const getUberRideUrl = (place) =>
    `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${place.lat}&dropoff[longitude]=${place.lng}&dropoff[nickname]=${encodeURIComponent(place.name)}`;

  const getPickMeRideUrl = () => `https://pickme.lk/`;

  return (
    <section className="planner-section" id="planner">
      <div className="planner-heading">
        <span className="section-label">SMART ITINERARY GENERATOR • LIVE WEATHER & 2-OPT TSP</span>
        <h2>Plan Your Personalized Galle Trip</h2>
        <p>
          Powered by live Galle weather telemetry and 2-Opt GPS route optimization to generate
          the shortest path, time schedule, and accurate budget breakdown.
        </p>

        {/* Live Galle Weather Telemetry Pill */}
        {liveWeather && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "12px",
              marginTop: "12px",
              padding: "8px 18px",
              borderRadius: "999px",
              background: liveWeather.isRaining
                ? "rgba(239, 68, 68, 0.14)"
                : "rgba(14, 165, 233, 0.14)",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              fontSize: "0.9rem",
            }}
          >
            <span>{liveWeather.isRaining ? "🌧️" : "☀️"}</span>
            <strong>Live Galle Weather: {liveWeather.temp}°C ({liveWeather.condition})</strong>
            <span>• 💧 {liveWeather.humidity}% Humidity</span>
            <span>• 💨 {liveWeather.wind} km/h</span>
          </div>
        )}
      </div>

      <div className="planner-layout">
        {/* Left: Preference Form */}
        <form className="planner-form" onSubmit={generateSmartItinerary}>
          <div className="form-row">
            <div className="form-group">
              <label>Total Budget (LKR)</label>
              <input
                type="number"
                min="1000"
                step="500"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                required
              />
            </div>

            <div className="form-group">
              <label>Available Time (Hours)</label>
              <input
                type="number"
                min="1"
                max="14"
                value={availableHours}
                onChange={(e) => setAvailableHours(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Number of Travellers</label>
              <input
                type="number"
                min="1"
                max="20"
                value={travellers}
                onChange={(e) => setTravellers(Number(e.target.value))}
                required
              />
            </div>

            <div className="form-group">
              <label>Transport Method</label>
              <select
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
              >
                <option value="PickMe (Tuk / Flex)">🛺 PickMe (Tuk / Flex)</option>
                <option value="Uber (Tuk / Zip)">🚕 Uber (Tuk / Zip)</option>
                <option value="Tuk-Tuk (Meter / Local)">🛵 Tuk-Tuk (Local)</option>
                <option value="Car / Van">🚗 Car / Van</option>
                <option value="Public Bus">🚌 Public Bus</option>
                <option value="Walking">🚶 Walking</option>
              </select>
            </div>
          </div>

          {selectedStay && (
            <div className="form-row">
              <div className="form-group">
                <label>Selected Stay</label>
                <input type="text" value={selectedStay.name} disabled />
              </div>

              <div className="form-group">
                <label>Number of Nights</label>
                <input
                  type="number"
                  min="1"
                  max="14"
                  value={nights}
                  onChange={(e) => setNights(Math.max(1, Number(e.target.value)))}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>
              Weather Forecast {liveWeather ? "(Auto-Synced with Live Galle API)" : "(Weather-Aware Mode)"}
            </label>
            <div className="weather-toggle">
              {["Sunny", "Rainy"].map((w) => (
                <button
                  type="button"
                  key={w}
                  className={weather === w ? "weather-btn active" : "weather-btn"}
                  onClick={() => setWeather(w)}
                >
                  {w === "Sunny" ? "☀️ Sunny / Clear" : "🌧️ Rainy (Indoor Priority)"}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Your Interests</label>
            <div className="interest-chips">
              {["Historical", "Beach", "Nature", "Cultural"].map((interest) => (
                <button
                  type="button"
                  key={interest}
                  className={
                    selectedInterests.includes(interest)
                      ? "interest-chip active"
                      : "interest-chip"
                  }
                  onClick={() => toggleInterest(interest)}
                >
                  {selectedInterests.includes(interest) ? "✓ " : "+ "}
                  {interest}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="generate-btn">
            ✨ Generate Optimized Smart Itinerary
          </button>
        </form>

        {/* Right: Generated Schedule & Budget Breakdown */}
        <div className="planner-results">
          {!hasGenerated ? (
            <div className="planner-placeholder">
              <span>🗺️</span>
              <h3>Ready to Plan Your Trip</h3>
              <p>
                Select <strong>PickMe</strong> or <strong>Uber</strong>, set
                your budget and interests, and click{" "}
                <strong>Generate Optimized Smart Itinerary</strong>.
              </p>
            </div>
          ) : (
            <>
              {weather === "Rainy" && (
                <div className="weather-alert">
                  🌧️ <strong>Rain-Shield Mode Active:</strong> Indoor & covered heritage sites
                  (Maritime Museum, Dutch Reformed Church, National Museum) are prioritized.
                </div>
              )}

              <h3>🗓️ 2-Opt Optimized Schedule ({itinerary.length} Stops)</h3>

              {itinerary.length === 0 ? (
                <p className="no-results">
                  No places fit within {availableHours} hours for the selected
                  interests. Try increasing available hours or selecting more
                  interests.
                </p>
              ) : (
                <div className="itinerary-list">
                  {itinerary.map((item, index) => (
                    <div className="itinerary-item" key={item.id}>
                      <div className="step-badge">{index + 1}</div>
                      <div className="itinerary-info">
                        <span className="time-tag">{item.timeSlot}</span>
                        <h4>
                          {item.name}{" "}
                          {item.isIndoor && (
                            <small style={{ color: "#38bdf8", fontWeight: "normal" }}>
                              (Indoor / Rain-Safe)
                            </small>
                          )}
                        </h4>
                        <p>
                          📍 {item.location} • 🚗 {item.distanceFromPrev} km (
                          {item.travelMinutes} min travel) • ⏱️ {item.duration}
                        </p>

                        <div className="ride-actions">
                          <a
                            href={getUberRideUrl(item)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ride-btn uber-btn"
                          >
                            🚕 Book Uber
                          </a>
                          <a
                            href={getPickMeRideUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ride-btn pickme-btn"
                          >
                            🛺 Book PickMe
                          </a>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="remove-stop-btn"
                        onClick={() => handleRemoveItem(item.id)}
                        title="Remove from itinerary"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {budgetSummary && itinerary.length > 0 && (
                <div className="budget-card">
                  <div className="budget-header">
                    <h3>💰 Estimated Trip Budget</h3>
                    <span
                      className={
                        budgetSummary.withinBudget
                          ? "budget-status ok"
                          : "budget-status over"
                      }
                    >
                      {budgetSummary.withinBudget
                        ? "✅ Within Budget"
                        : "⚠️ Over Budget"}
                    </span>
                  </div>

                  <div className="budget-rows">
                    {selectedStay && (
                      <div className="budget-row">
                        <span>
                          🏨 Stay: {selectedStay.name} ({nights} night
                          {nights > 1 ? "s" : ""})
                        </span>
                        <strong>
                          LKR {budgetSummary.stayCost.toLocaleString()}
                        </strong>
                      </div>
                    )}
                    <div className="budget-row">
                      <span>
                        Transport ({transport} • {budgetSummary.totalDistance} km)
                      </span>
                      <strong>
                        LKR {budgetSummary.transportCost.toLocaleString()}
                      </strong>
                    </div>
                    <div className="budget-row">
                      <span>Entrance Fees ({travellers} travellers)</span>
                      <strong>
                        LKR {budgetSummary.entranceCost.toLocaleString()}
                      </strong>
                    </div>
                    <div className="budget-row">
                      <span>Food & Refreshments (Est.)</span>
                      <strong>
                        LKR {budgetSummary.foodCost.toLocaleString()}
                      </strong>
                    </div>
                    <div className="budget-row">
                      <span>Other Expenses (Est.)</span>
                      <strong>
                        LKR {budgetSummary.otherCost.toLocaleString()}
                      </strong>
                    </div>
                    <div className="budget-row total">
                      <span>Total Estimated Cost</span>
                      <strong>
                        LKR {budgetSummary.totalCost.toLocaleString()}
                      </strong>
                    </div>
                  </div>
                  <small className="estimate-note">
                    * Accommodation, Uber, PickMe, entrance fees, and food amounts are estimated
                    using 2-Opt shortest-path distance calculations.
                  </small>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default TripPlanner;