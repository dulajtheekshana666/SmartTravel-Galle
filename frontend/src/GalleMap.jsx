import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

function GalleMap({ destinations, activeItinerary }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Initialize map centered on Galle
    const map = L.map(mapContainerRef.current).setView([6.0245, 80.228], 14);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !layerGroupRef.current) return;

    const layerGroup = layerGroupRef.current;
    layerGroup.clearLayers();

    const placesToShow =
      activeItinerary && activeItinerary.length > 0
        ? activeItinerary
        : destinations;

    const routeCoords = [];

    placesToShow.forEach((place, idx) => {
      const stopNumber =
        activeItinerary && activeItinerary.length > 0 ? idx + 1 : "•";

      const customIcon = L.divIcon({
        className: "custom-map-pin",
        html: `<div class="pin-badge">${stopNumber}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([place.lat, place.lng], { icon: customIcon });
      marker.bindPopup(`
        <strong>${
          activeItinerary && activeItinerary.length > 0
            ? `Stop ${idx + 1}: `
            : ""
        }${place.name}</strong><br/>
        <span>${place.category} • ${place.duration}</span>
        ${place.timeSlot ? `<br/><small>🕒 ${place.timeSlot}</small>` : ""}
      `);
      marker.addTo(layerGroup);

      routeCoords.push([place.lat, place.lng]);
    });

    // Draw route polyline if an itinerary is generated
    if (activeItinerary && activeItinerary.length > 1) {
      const polyline = L.polyline(routeCoords, {
        color: "#0284c7",
        weight: 4,
        dashArray: "8, 8",
      }).addTo(layerGroup);

      mapInstanceRef.current.fitBounds(polyline.getBounds(), {
        padding: [40, 40],
      });
    }
  }, [destinations, activeItinerary]);

  return (
    <section className="map-section" id="map">
      <div className="planner-heading">
        <span className="section-label">INTERACTIVE MAP & ROUTE</span>
        <h2>
          {activeItinerary && activeItinerary.length > 0
            ? "Your Suggested Galle Route"
            : "Explore Galle Attractions on Map"}
        </h2>
        <p>
          {activeItinerary && activeItinerary.length > 0
            ? "Follow the numbered stops in order to complete your personalized itinerary."
            : "Click any pin to view attraction details, or generate an itinerary above to see your route."}
        </p>
      </div>

      <div className="map-wrapper">
        <div ref={mapContainerRef} className="leaflet-map-box"></div>
      </div>
    </section>
  );
}

export default GalleMap;