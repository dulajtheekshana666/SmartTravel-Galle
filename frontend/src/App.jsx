import { useState, useEffect, useCallback } from "react";
import "./App.css";
import { destinations as fallbackDestinations } from "./data/destinations";
import { accommodations as fallbackStays } from "./data/accommodations";
import HeroSlider from "./HeroSlider";
import AttractionDetails from "./AttractionDetails";
import Accommodations from "./Accommodations";
import TripPlanner from "./TripPlanner";
import GalleMap from "./GalleMap";
import { AuthModal, BookingModal, AdminDashboardModal } from "./AuthAndAdminModals";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const REAL_GALLE_PLACE_PHOTOS = {
  "Galle Dutch Fort":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Gallefort%20Aerial%20view.jpg?width=1000",
  "Galle Fort":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Gallefort%20Aerial%20view.jpg?width=1000",
  "Galle Lighthouse":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Galle%20Lighthouse%201.jpg?width=1000",
  "Unawatuna Beach":
    "https://commons.wikimedia.org/wiki/Special:FilePath/The%20Turquoise%20Beach%20-%20Unawatuna.jpg?width=1000",
  "Jungle Beach":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Towards%20Jungle%20Beach%20-%20panoramio.jpg?width=1000",
  "Japanese Peace Pagoda":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Japanese%20Peace%20Pagoda%2C%20Unawatuna.jpg?width=1000",
  "Dutch Reformed Church":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Groote%20Kerk%20Galle.jpg?width=1000",
  "Hikkaduwa Coral Reef":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Thiranagama%20beach%20-%20Sri%20Lanka.jpg?width=1000",
  "Hikkaduwa Beach":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Thiranagama%20beach%20-%20Sri%20Lanka.jpg?width=1000",
  "Koggala Lake":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Stilt%20fishing%20Sri%20Lanka%20(29445683784).jpg?width=1000",
  "Koggala Beach":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Stick%20Fishermen%20Of%20Sri%20Lanka%20(236979757).jpeg?width=1000",
  "Dharmapala Park":
    "https://commons.wikimedia.org/wiki/Special:FilePath/GalleDharmapalaPark.jpg?width=1000",
  "Seenigama Muhudu Viharaya":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Seenigama%20Muhudu%20Viharaya.jpg?width=1000",
  "Hiyare Forest Reserve":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Hiyare%20forest.jpg?width=1000",
  "Wakwella Bridge":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Wackwella%2C%20Galle.JPG?width=1000",
  "Flag Rock Bastion":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Sunsetting%20at%20galle%20fort%20-%20panoramio.jpg?width=1000",
  "Galle Fort Clock Tower":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Galle%2C%20view%20on%20the%20Dutch%20Ford%20-%20panoramio.jpg?width=1000",
  "National Maritime Museum":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Old%20Dutch%20Hospital%2C%20Galle.jpg?width=1000",
  "Old Dutch Hospital":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Old%20Dutch%20Hospital%2C%20Galle.jpg?width=1000",
  "Meeran Jumma Masjid":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Meeran%20Jumma%20Masjid%2C%20Galle.jpg?width=1000",
  "Yatagala Raja Maha Viharaya":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Hikkaduwa-temple-Kumarakanda.jpg?width=1000",
  "Dalawella Beach":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Unawatuna%20Beach%2C%20Galle.jpg?width=1000",
  "Thalpe Beach":
    "https://commons.wikimedia.org/wiki/Special:FilePath/The%20Turquoise%20Beach%20-%20Unawatuna.jpg?width=1000",
};

const CATEGORY_REAL_GALLE_GALLERY = {
  Historical: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Gallefort%20Aerial%20view.jpg?width=900",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Galle%20Lighthouse%201.jpg?width=900",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Groote%20Kerk%20Galle.jpg?width=900",
  ],
  Beach: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/The%20Turquoise%20Beach%20-%20Unawatuna.jpg?width=900",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Towards%20Jungle%20Beach%20-%20panoramio.jpg?width=900",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Thiranagama%20beach%20-%20Sri%20Lanka.jpg?width=900",
  ],
  Cultural: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Japanese%20Peace%20Pagoda%2C%20Unawatuna.jpg?width=900",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Seenigama%20Muhudu%20Viharaya.jpg?width=900",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Hikkaduwa-temple-Kumarakanda.jpg?width=900",
  ],
  Nature: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Hiyare%20forest.jpg?width=900",
    "https://commons.wikimedia.org/wiki/Special:FilePath/GalleDharmapalaPark.jpg?width=900",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Wackwella%2C%20Galle.JPG?width=900",
  ],
  Adventure: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Stilt%20fishing%20Sri%20Lanka%20(29445683784).jpg?width=900",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Sunsetting%20at%20galle%20fort%20-%20panoramio.jpg?width=900",
  ],
};

const REAL_STAY_PHOTOS = [
  "https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/338504/pexels-photo-338504.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/189296/pexels-photo-189296.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/1268871/pexels-photo-1268871.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/2034335/pexels-photo-2034335.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/1134176/pexels-photo-1134176.jpeg?auto=compress&cs=tinysrgb&w=900",
];

const DEFAULT_SAFE_PLACE_IMAGE =
  "https://commons.wikimedia.org/wiki/Special:FilePath/Gallefort%20Aerial%20view.jpg?width=900";

function getMatchedRealPhoto(name, category = "Cultural", index = 0) {
  if (!name) return DEFAULT_SAFE_PLACE_IMAGE;
  if (REAL_GALLE_PLACE_PHOTOS[name]) return REAL_GALLE_PLACE_PHOTOS[name];

  const lower = name.toLowerCase();
  for (const [key, url] of Object.entries(REAL_GALLE_PLACE_PHOTOS)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) {
      return url;
    }
  }

  const gallery =
    CATEGORY_REAL_GALLE_GALLERY[category] || CATEGORY_REAL_GALLE_GALLERY.Cultural;
  return gallery[index % gallery.length];
}

async function fetchLiveWikimediaPhoto(placeName, category = "Cultural", idx = 0) {
  const direct = getMatchedRealPhoto(placeName, category, idx);
  if (REAL_GALLE_PLACE_PHOTOS[placeName]) {
    return { image: direct, description: null };
  }

  try {
    const wikiRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(placeName)}`
    );
    if (wikiRes.ok) {
      const wikiData = await wikiRes.json();
      const wikiImg = wikiData.originalimage?.source || wikiData.thumbnail?.source;
      if (wikiImg) {
        return { image: wikiImg, description: wikiData.extract || null };
      }
    }

    const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      placeName + " Sri Lanka"
    )}&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json&origin=*`;
    const cRes = await fetch(commonsUrl);
    if (cRes.ok) {
      const cData = await cRes.json();
      const pages = cData.query?.pages ? Object.values(cData.query.pages) : [];
      const thumb = pages[0]?.imageinfo?.[0]?.thumburl || pages[0]?.imageinfo?.[0]?.url;
      if (thumb) {
        return { image: thumb, description: null };
      }
    }
  } catch {
    // Fallback
  }

  return { image: direct, description: null };
}

function attachRealPhotosToPlaces(list) {
  return list.map((item, idx) => ({
    ...item,
    id: item._id || item.id,
    image: item.image || getMatchedRealPhoto(item.name, item.category, idx),
  }));
}

function attachRealPhotosToStays(list) {
  return list.map((stay, idx) => ({
    ...stay,
    id: stay._id || stay.id,
    category: "Accommodation",
    isAccommodation: true,
    duration: "Overnight Stay",
    fee: stay.priceDisplay || `LKR ${stay.pricePerNight?.toLocaleString()} / night`,
    image:
      stay.image && stay.image.startsWith("http")
        ? stay.image
        : REAL_STAY_PHOTOS[idx % REAL_STAY_PHOTOS.length],
  }));
}

function App() {
  // User Authentication State
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("smartTravelUser");
    return saved ? JSON.parse(saved) : null;
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [bookingStay, setBookingStay] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [dbDestinations, setDbDestinations] = useState(() =>
    attachRealPhotosToPlaces(fallbackDestinations)
  );
  const [mapGallePlaces, setMapGallePlaces] = useState([]);
  const [isLoadingMapPlaces, setIsLoadingMapPlaces] = useState(false);

  const [dbAccommodations, setDbAccommodations] = useState(() =>
    attachRealPhotosToStays(fallbackStays)
  );
  const [mapGalleStays, setMapGalleStays] = useState([]);
  const [isLoadingMapStays, setIsLoadingMapStays] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);

  const [search, setSearch] = useState("");
  const [searchScope, setSearchScope] = useState("visiting");
  const [suggestions, setSuggestions] = useState([]);
  const [liveSearchedPlaces, setLiveSearchedPlaces] = useState([]);
  const [liveSearchedStays, setLiveSearchedStays] = useState([]);
  const [isSearchingLive, setIsSearchingLive] = useState(false);

  const [category, setCategory] = useState("All");
  const [visiblePlacesCount, setVisiblePlacesCount] = useState(18);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [selectedStay, setSelectedStay] = useState(null);
  const [customTrip, setCustomTrip] = useState([]);
  const [activeItinerary, setActiveItinerary] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [toast, setToast] = useState(null);
  const [savedPlans, setSavedPlans] = useState([]);

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("smartTravelDarkMode") === "true";
  });

  useEffect(() => {
    localStorage.setItem("smartTravelDarkMode", darkMode);
  }, [darkMode]);

  const showToast = (message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem("smartTravelUser", JSON.stringify(userData));
    if (userData.wishlist) setFavorites(userData.wishlist);
    showToast(
      `👋 Welcome, ${userData.name}! (${userData.role === "admin" ? "Admin Mode" : "Tourist Account"})`,
      "success"
    );
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("smartTravelUser");
    setSavedPlans([]);
    setBookings([]);
    showToast("Logged out successfully", "info");
  };

  // Load All Galle Map Places
  const fetchAllGalleMapPlaces = useCallback(async () => {
    setIsLoadingMapPlaces(true);
    try {
      const bbox = "5.97,80.08,6.16,80.35";
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["tourism"~"attraction|museum|viewpoint|gallery|artwork|theme_park|zoo"](${bbox});
          way["tourism"~"attraction|museum|viewpoint"](${bbox});
          node["historic"~"monument|memorial|fort|ruins|archaeological_site|castle"](${bbox});
          way["historic"~"fort|monument|ruins"](${bbox});
          node["natural"="beach"](${bbox});
          way["natural"="beach"](${bbox});
          node["amenity"="place_of_worship"]["name"](${bbox});
        );
        out center 90;
      `;

      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: overpassQuery,
      });

      if (!res.ok) throw new Error("Overpass API busy");
      const data = await res.json();

      const seen = new Set();
      const rawPlaces = [];

      (data.elements || []).forEach((el) => {
        const tags = el.tags || {};
        const name = tags.name || tags["name:en"];
        if (!name || seen.has(name.toLowerCase())) return;
        seen.add(name.toLowerCase());

        const lat = el.lat || el.center?.lat;
        const lng = el.lon || el.center?.lon;
        if (!lat || !lng) return;

        let cat = "Cultural";
        let isIndoor = false;
        if (tags.natural === "beach" || name.toLowerCase().includes("beach")) {
          cat = "Beach";
        } else if (tags.historic || tags.tourism === "museum") {
          cat = "Historical";
          isIndoor = tags.tourism === "museum";
        } else if (
          tags.tourism === "viewpoint" ||
          name.toLowerCase().includes("forest") ||
          name.toLowerCase().includes("park") ||
          name.toLowerCase().includes("lake")
        ) {
          cat = "Nature";
        } else if (
          name.toLowerCase().includes("surf") ||
          name.toLowerCase().includes("dive")
        ) {
          cat = "Adventure";
        }

        const area =
          tags["addr:suburb"] || tags["addr:city"] || "Galle District, Sri Lanka";

        rawPlaces.push({
          id: `osm-place-${el.id}`,
          name,
          category: cat,
          isAccommodation: false,
          isMapLive: true,
          location: area,
          description:
            tags.description ||
            `${name} is a notable ${cat.toLowerCase()} visiting spot in ${area} (GPS: ${Number(
              lat
            ).toFixed(4)}, ${Number(lng).toFixed(4)}).`,
          duration: "1.5 hours",
          durationHours: 1.5,
          fee: tags.fee === "yes" ? "Ticket Required" : "Free Entry",
          feeAmount: tags.fee === "yes" ? 500 : 0,
          isIndoor,
          lat: Number(lat),
          lng: Number(lng),
        });
      });

      const enrichedMapPlaces = await Promise.all(
        rawPlaces.slice(0, 45).map(async (p, idx) => {
          if (idx < 25) {
            const media = await fetchLiveWikimediaPhoto(p.name, p.category, idx);
            return {
              ...p,
              image: media.image,
              description: media.description || p.description,
            };
          }
          return {
            ...p,
            image: getMatchedRealPhoto(p.name, p.category, idx),
          };
        })
      );

      setMapGallePlaces(enrichedMapPlaces);
    } catch (err) {
      console.error("Map visiting places load error:", err);
    } finally {
      setIsLoadingMapPlaces(false);
    }
  }, []);

  // Load All Galle Map Stays
  const fetchAllGalleMapStays = useCallback(async () => {
    setIsLoadingMapStays(true);
    try {
      const bbox = "5.97,80.08,6.16,80.35";
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["tourism"~"hotel|guest_house|chalet|resort|hostel|motel"](${bbox});
          way["tourism"~"hotel|guest_house|chalet|resort|hostel|motel"](${bbox});
        );
        out center 120;
      `;

      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: overpassQuery,
      });

      if (!res.ok) throw new Error("Overpass API busy");
      const data = await res.json();

      const seenNames = new Set();
      const parsedStays = [];

      (data.elements || []).forEach((el, idx) => {
        const tags = el.tags || {};
        const name = tags.name || tags["name:en"];
        if (!name || seenNames.has(name.toLowerCase())) return;
        seenNames.add(name.toLowerCase());

        const lat = el.lat || el.center?.lat;
        const lng = el.lon || el.center?.lon;
        if (!lat || !lng) return;

        const lowerName = name.toLowerCase();
        const tourismTag = (tags.tourism || "").toLowerCase();

        let stayType = "Hotel";
        let estPrice = 16500;
        if (
          tourismTag === "chalet" ||
          lowerName.includes("cabana") ||
          lowerName.includes("hut") ||
          lowerName.includes("bungalow")
        ) {
          stayType = "Cabana";
          estPrice = 11500;
        } else if (
          tourismTag === "guest_house" ||
          tourismTag === "hostel" ||
          lowerName.includes("guest") ||
          lowerName.includes("homestay") ||
          lowerName.includes("rest")
        ) {
          stayType = "Guesthouse";
          estPrice = 7500;
        } else if (lowerName.includes("villa")) {
          stayType = "Villa";
          estPrice = 24000;
        }

        const area =
          tags["addr:suburb"] ||
          tags["addr:city"] ||
          tags["addr:street"] ||
          "Galle District, Sri Lanka";

        const amenities = [];
        if (tags.internet_access === "wlan" || tags.internet_access === "yes")
          amenities.push("Free Wi-Fi");
        if (tags.air_conditioning === "yes") amenities.push("A/C");
        if (tags.swimming_pool === "yes") amenities.push("Pool");
        if (tags.restaurant === "yes") amenities.push("Restaurant");
        if (amenities.length === 0) {
          amenities.push("Wi-Fi", "Parking", "Local Hospitality");
        }

        parsedStays.push({
          id: `osm-stay-${el.id}`,
          name,
          type: stayType,
          category: "Accommodation",
          isAccommodation: true,
          isMapLive: true,
          location: area,
          description:
            tags.description ||
            `${stayType} located in ${area}. Loaded directly from Galle live map.`,
          pricePerNight: estPrice,
          priceDisplay: `Est. LKR ${estPrice.toLocaleString()} / night`,
          rating: tags.stars ? `${tags.stars}.0 ★` : "4.5 ★",
          amenities,
          lat: Number(lat),
          lng: Number(lng),
          image: tags.image || REAL_STAY_PHOTOS[idx % REAL_STAY_PHOTOS.length],
        });
      });

      setMapGalleStays(parsedStays);
    } catch (err) {
      console.error("Map stay load error:", err);
    } finally {
      setIsLoadingMapStays(false);
    }
  }, []);

  const loadFromBackend = useCallback(async () => {
    try {
      const headers = user?.token ? { Authorization: `Bearer ${user.token}` } : {};
      const requests = [
        fetch(`${API_BASE}/destinations`),
        fetch(`${API_BASE}/accommodations`),
      ];
      if (user?.token) {
        requests.push(fetch(`${API_BASE}/plans`, { headers }));
        requests.push(fetch(`${API_BASE}/bookings`, { headers }));
      }

      const [destRes, stayRes, planRes, bookRes] = await Promise.all(requests);

      if (destRes?.ok) {
        const destData = await destRes.json();
        if (destData.length > 0) {
          const enrichedPlaces = await Promise.all(
            attachRealPhotosToPlaces(destData).map(async (p, idx) => {
              const media = await fetchLiveWikimediaPhoto(p.name, p.category, idx);
              return { ...p, image: p.image || media.image };
            })
          );
          setDbDestinations(enrichedPlaces);
        }
      }

      if (stayRes?.ok) {
        const stayData = await stayRes.json();
        if (stayData.length > 0) {
          setDbAccommodations(attachRealPhotosToStays(stayData));
        }
      }

      if (planRes?.ok) {
        const planData = await planRes.json();
        setSavedPlans(planData.map((p) => ({ ...p, id: p._id || p.id })));
      }

      if (bookRes?.ok) {
        const bookData = await bookRes.json();
        setBookings(bookData);
      }

      setBackendConnected(true);
    } catch {
      setBackendConnected(false);
    }
  }, [user]);

  useEffect(() => {
    loadFromBackend();
  }, [loadFromBackend]);

  useEffect(() => {
    fetchAllGalleMapPlaces();
    fetchAllGalleMapStays();
  }, [fetchAllGalleMapPlaces, fetchAllGalleMapStays]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      showToast(
        next ? "🌙 Cyber Dark Mode Activated" : "☀️ Light Ice Mode Activated",
        "info"
      );
      return next;
    });
  };

  useEffect(() => {
    const q = search.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const scopeSuffix =
          searchScope === "accommodation"
            ? " hotel resort villa cabana guesthouse Galle Sri Lanka"
            : " Galle Sri Lanka";
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          q + scopeSuffix
        )}&limit=6`;

        const res = await fetch(url);
        const data = await res.json();
        setSuggestions(data);
      } catch {
        setSuggestions([]);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [search, searchScope]);

  const executePlaceSearch = async (customQuery) => {
    const query = (customQuery ?? search).trim();
    setSuggestions([]);

    if (searchScope === "accommodation") {
      document.getElementById("stays")?.scrollIntoView({ behavior: "smooth" });
    } else {
      document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
    }

    if (!query) {
      setLiveSearchedPlaces([]);
      setLiveSearchedStays([]);
      return;
    }

    setIsSearchingLive(true);
    try {
      const scopeSuffix =
        searchScope === "accommodation"
          ? " hotel resort villa cabana guesthouse Galle Sri Lanka"
          : " Galle Sri Lanka";
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query + scopeSuffix
      )}&limit=8`;

      const res = await fetch(url);
      const data = await res.json();

      const mappedPlaces = [];
      const mappedStays = [];

      await Promise.all(
        data.map(async (item, idx) => {
          const rawName = item.name || item.display_name.split(",")[0];
          const lower = (item.display_name + " " + item.type).toLowerCase();

          const isStay =
            searchScope === "accommodation" ||
            lower.includes("hotel") ||
            lower.includes("resort") ||
            lower.includes("cabana") ||
            lower.includes("villa") ||
            lower.includes("guest") ||
            lower.includes("homestay");

          if (isStay) {
            mappedStays.push({
              id: `live-stay-${item.place_id || idx}`,
              name: rawName,
              type: lower.includes("cabana")
                ? "Cabana"
                : lower.includes("guest")
                ? "Guesthouse"
                : lower.includes("villa")
                ? "Villa"
                : "Hotel",
              category: "Accommodation",
              isAccommodation: true,
              isMapLive: true,
              location:
                item.display_name.split(",").slice(1, 3).join(",").trim() ||
                "Galle, Sri Lanka",
              description: `Discovered stay: ${item.display_name}. Select to include in your trip budget.`,
              pricePerNight: 14500,
              priceDisplay: "Est. LKR 14,500 / night",
              rating: "4.6 ★",
              amenities: ["Wi-Fi", "A/C", "Breakfast"],
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
              image: REAL_STAY_PHOTOS[idx % REAL_STAY_PHOTOS.length],
            });
          } else {
            let detectedCat = "Cultural";
            if (lower.includes("beach") || lower.includes("bay") || lower.includes("reef")) {
              detectedCat = "Beach";
            } else if (lower.includes("surf") || lower.includes("dive")) {
              detectedCat = "Adventure";
            } else if (
              lower.includes("fort") ||
              lower.includes("church") ||
              lower.includes("museum")
            ) {
              detectedCat = "Historical";
            } else if (
              lower.includes("forest") ||
              lower.includes("lake") ||
              lower.includes("park")
            ) {
              detectedCat = "Nature";
            }

            const media = await fetchLiveWikimediaPhoto(rawName, detectedCat, idx);

            mappedPlaces.push({
              id: `live-place-${item.place_id || idx}`,
              name: rawName,
              category: detectedCat,
              isAccommodation: false,
              location:
                item.display_name.split(",").slice(1, 3).join(",").trim() ||
                "Galle, Sri Lanka",
              description:
                media.description ||
                `Discovered location: ${item.display_name}. Add this visiting place to your personalized itinerary.`,
              duration: "1.5 hours",
              durationHours: 1.5,
              fee: "Free / Est.",
              feeAmount: 0,
              isIndoor: false,
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
              image: media.image,
              isLiveResult: true,
            });
          }
        })
      );

      setLiveSearchedPlaces(mappedPlaces);
      setLiveSearchedStays(mappedStays);
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setIsSearchingLive(false);
    }
  };

  const handleFormSearch = (e) => {
    e.preventDefault();
    executePlaceSearch();
  };

  const toggleFavorite = async (e, id, name) => {
    e.stopPropagation();
    const isAlreadyFav = favorites.includes(id);

    if (isAlreadyFav) {
      setFavorites((prev) => prev.filter((item) => item !== id));
      showToast(`Removed ${name} from favorites`, "info");
    } else {
      setFavorites((prev) => [...prev, id]);
      showToast(`❤️ Saved ${name} to your wishlist!`, "success");
    }

    // Sync with MongoDB if logged in and it's a MongoDB ObjectId
    if (user?.token && String(id).length === 24) {
      try {
        await fetch(`${API_BASE}/auth/wishlist/${id}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${user.token}` },
        });
      } catch {
        // Ignore
      }
    }
  };

  const handleAddToTrip = (place) => {
    if (place.isAccommodation) {
      setSelectedStay(place);
      showToast(`🏨 Selected ${place.name} as your trip stay!`, "success");
      setSelectedPlace(null);
      return;
    }

    if (!customTrip.some((p) => p.id === place.id)) {
      setCustomTrip((prev) => [...prev, place]);
      showToast(`✨ ${place.name} added to your trip preferences!`, "success");
    } else {
      showToast(`ℹ️ ${place.name} is already in your trip!`, "info");
    }
    setSelectedPlace(null);
  };

  const handleRemoveFromTrip = (id) => {
    setCustomTrip((prev) => prev.filter((p) => p.id !== id));
    setActiveItinerary((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSelectStay = (stay) => {
    setSelectedStay(stay);
    if (stay) {
      showToast(`🏨 Selected ${stay.name} (${stay.priceDisplay})`, "success");
    } else {
      showToast(`Removed overnight stay from trip budget`, "info");
    }
  };

  const handleSavePlan = async () => {
    if (!user?.token) {
      showToast("🔐 Please Sign In to save plans to your account!", "info");
      setIsAuthOpen(true);
      return;
    }
    if (activeItinerary.length === 0) {
      showToast("⚠️ Please generate an itinerary first before saving!", "info");
      return;
    }
    const planName = prompt(
      "Enter a name for this Galle travel plan:",
      `Galle Trip #${savedPlans.length + 1}`
    );
    if (!planName) return;

    const payload = {
      name: planName,
      createdAt: new Date().toLocaleDateString(),
      selectedStay,
      stops: activeItinerary,
    };

    try {
      const res = await fetch(`${API_BASE}/plans`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const saved = await res.json();
        setSavedPlans((prev) => [{ ...saved, id: saved._id }, ...prev]);
        showToast(`💾 "${planName}" saved to your account!`, "success");
      }
    } catch {
      showToast("❌ Could not save plan", "info");
    }
  };

  const handleEditOrLoadPlan = (plan) => {
    setCustomTrip(plan.stops);
    setActiveItinerary(plan.stops);
    if (plan.selectedStay) setSelectedStay(plan.selectedStay);
    showToast(`✏️ Loaded "${plan.name}" into Trip Planner!`, "success");
    document.getElementById("planner")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDeletePlan = async (id) => {
    try {
      await fetch(`${API_BASE}/plans/${id}`, {
        method: "DELETE",
        headers: user?.token ? { Authorization: `Bearer ${user.token}` } : {},
      });
    } catch {
      // Ignore
    }
    setSavedPlans((prev) => prev.filter((plan) => plan.id !== id));
    showToast(`🗑️ Travel plan deleted`, "info");
  };

  const placeMap = new Map();
  [...dbDestinations, ...mapGallePlaces, ...liveSearchedPlaces].forEach((p) => {
    const key = p.name.trim().toLowerCase();
    if (!placeMap.has(key)) placeMap.set(key, p);
  });
  const visitingPlacesList = Array.from(placeMap.values());

  const filteredVisitingPlaces = visitingPlacesList.filter((place) => {
    const matchesSearch =
      searchScope === "accommodation" ||
      search.trim() === "" ||
      place.name.toLowerCase().includes(search.toLowerCase()) ||
      place.location.toLowerCase().includes(search.toLowerCase()) ||
      place.isLiveResult;

    const matchesCategory =
      category === "All"
        ? true
        : category === "Favorites"
        ? favorites.includes(place.id)
        : place.category === category;

    return matchesSearch && matchesCategory;
  });

  const stayMap = new Map();
  [...dbAccommodations, ...mapGalleStays, ...liveSearchedStays].forEach((s) => {
    const key = s.name.trim().toLowerCase();
    if (!stayMap.has(key)) stayMap.set(key, s);
  });
  const allAccommodationsList = Array.from(stayMap.values());

  if (selectedPlace) {
    return (
      <div className={`app ${darkMode ? "dark-mode" : ""}`}>
        <AttractionDetails
          place={selectedPlace}
          onBack={() => setSelectedPlace(null)}
          onAddToTrip={handleAddToTrip}
        />
      </div>
    );
  }

  return (
    <div className={`app ${darkMode ? "dark-mode" : ""}`}>
      {toast && (
        <div className={`cyber-toast ${toast.type}`}>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Auth, Booking & Admin Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        apiBase={API_BASE}
      />

      <BookingModal
        stay={bookingStay}
        user={user}
        onClose={() => setBookingStay(null)}
        onBookingCreated={() => {
          showToast("🎉 Booking inquiry sent! Check your bookings below.", "success");
          loadFromBackend();
        }}
        apiBase={API_BASE}
      />

      <AdminDashboardModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        user={user}
        apiBase={API_BASE}
        destinations={dbDestinations}
        accommodations={dbAccommodations}
        bookings={bookings}
        onDataUpdated={loadFromBackend}
        showToast={showToast}
      />

      {/* Navigation Bar */}
      <nav className="navbar dark-glass-nav">
        <a href="#home" className="logo">
          <span className="logo-icon">✈</span>
          Smart<span>Travel</span>
        </a>

        <div className="nav-links">
          <a href="#home" className="active">Home</a>
          <a href="#explore">Places ({visitingPlacesList.length})</a>
          <a href="#stays">Stays ({allAccommodationsList.length})</a>
          <a href="#planner">Planner</a>
          <a href="#map">Map</a>
          <a href="#saved">Saved ({savedPlans.length})</a>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className={`theme-toggle-btn ${darkMode ? "is-dark" : ""}`}
            onClick={toggleDarkMode}
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            <span className="toggle-track">
              <span className="toggle-thumb">{darkMode ? "🌙" : "☀️"}</span>
            </span>
          </button>

          {user?.role === "admin" && (
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="signup-btn"
              style={{ background: "#7c3aed", border: "none", cursor: "pointer" }}
            >
              🛡️ Admin Panel
            </button>
          )}

          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="nav-fav-pill">👤 {user.name.split(" ")[0]}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="signup-btn"
                style={{ background: "#ef4444", border: "none", cursor: "pointer" }}
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="signup-btn"
              style={{ border: "none", cursor: "pointer" }}
            >
              Sign In
            </button>
          )}
        </div>
      </nav>

      {/* Auto-Playing Hero Slider */}
      <HeroSlider
        destinations={dbDestinations}
        onExplorePlace={setSelectedPlace}
        onAddToTrip={handleAddToTrip}
      />

      {/* Universal Live Search Hub */}
      <section className="search-section" id="search-hub">
        <div className="search-heading">
          <span className="section-label">
            {backendConnected
              ? "🟢 MONGODB ATLAS + JWT AUTHENTICATED CLOUD"
              : "GALLE PILOT & LIVE MAP SEARCH"}
          </span>
          <h2>Where do you want to go?</h2>
          <p>
            Search visiting places or live map accommodations across Galle and Sri Lanka.
          </p>
        </div>

        <div className="category-list" style={{ justifyContent: "center", marginBottom: "16px" }}>
          {[
            { id: "visiting", label: "📍 Search Visiting Places" },
            { id: "accommodation", label: "🏨 Search Accommodations" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={searchScope === tab.id ? "category active-category" : "category"}
              onClick={() => setSearchScope(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", maxWidth: "680px", margin: "0 auto" }}>
          <form className="search-box" onSubmit={handleFormSearch}>
            <div className="search-input">
              <span>🔍</span>
              <input
                type="text"
                placeholder={
                  searchScope === "accommodation"
                    ? "Type any hotel, cabana, villa or guesthouse in Galle..."
                    : "Type Galle Fort, Unawatuna, Thalpe, Yatagala, or any place..."
                }
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (e.target.value.trim() === "") {
                    setLiveSearchedPlaces([]);
                    setLiveSearchedStays([]);
                    setSuggestions([]);
                  }
                }}
              />
            </div>

            <button type="submit" className="search-btn" disabled={isSearchingLive}>
              {isSearchingLive ? "Searching..." : "Search"}
            </button>
          </form>

          {suggestions.length > 0 && (
            <div className="live-suggestions-dropdown">
              {suggestions.map((item) => {
                const title = item.name || item.display_name.split(",")[0];
                return (
                  <button
                    key={item.place_id}
                    type="button"
                    className="suggestion-item-btn"
                    onClick={() => {
                      setSearch(title);
                      executePlaceSearch(title);
                    }}
                  >
                    <span>{searchScope === "accommodation" ? "🏨" : "📍"}</span>
                    <div>
                      <strong>{title}</strong>
                      <small>{item.display_name}</small>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 01: VISITING PLACES */}
      <section className="destinations-section" id="explore">
        <div className="section-top">
          <div>
            <span className="section-label">01 • LIVE MAP VISITING PLACES • GALLE DISTRICT</span>
            <h2>Galle Visiting Places & Attractions</h2>
            <p>
              Historical forts, beaches, temples, museums, and viewpoints loaded from Galle live map & database.
            </p>
          </div>
          <span className="destination-count">
            {isLoadingMapPlaces ? "Loading Map Places..." : `${filteredVisitingPlaces.length} Visiting Places`}
          </span>
        </div>

        <div className="category-list">
          {["All", "Historical", "Beach", "Cultural", "Nature", "Adventure", "Favorites"].map(
            (item) => (
              <button
                key={item}
                className={category === item ? "category active-category" : "category"}
                onClick={() => {
                  setCategory(item);
                  setVisiblePlacesCount(18);
                }}
              >
                {item === "Favorites" ? `❤️ Favorites (${favorites.length})` : item}
              </button>
            )
          )}
        </div>

        <div className="destination-grid">
          {filteredVisitingPlaces.slice(0, visiblePlacesCount).map((place) => {
            const isFav = favorites.includes(place.id);
            return (
              <article className="destination-card" key={place.id}>
                <div className="card-image">
                  <img
                    src={place.image}
                    alt={place.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = DEFAULT_SAFE_PLACE_IMAGE;
                    }}
                  />
                  <span className="place-category">
                    {place.isMapLive ? `🗺️ ${place.category}` : place.category}
                  </span>
                  <button
                    type="button"
                    className={`fav-heart-btn ${isFav ? "active" : ""}`}
                    onClick={(e) => toggleFavorite(e, place.id, place.name)}
                  >
                    {isFav ? "❤️" : "🤍"}
                  </button>
                  <span className="card-duration-tag">⏱️ {place.duration}</span>
                </div>

                <div className="card-content">
                  <span className="place-location">📍 {place.location}</span>
                  <h3>{place.name}</h3>
                  <p>{place.description}</p>

                  <div className="card-action-row">
                    <button
                      className="details-btn"
                      style={{ flex: 1 }}
                      onClick={() => setSelectedPlace(place)}
                    >
                      View Details <span>→</span>
                    </button>
                    <button
                      className="quick-add-icon-btn"
                      onClick={() => handleAddToTrip(place)}
                    >
                      + Add to Trip
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {visiblePlacesCount < filteredVisitingPlaces.length && (
          <div style={{ textAlign: "center", marginTop: "24px" }}>
            <button
              type="button"
              className="generate-btn"
              style={{ width: "auto", padding: "12px 28px" }}
              onClick={() => setVisiblePlacesCount((prev) => prev + 18)}
            >
              Load More Visiting Places ({filteredVisitingPlaces.length - visiblePlacesCount} remaining)
            </button>
          </div>
        )}
      </section>

      {/* SECTION 02: ACCOMMODATIONS + QUICK BOOKING BAR */}
      <Accommodations
        accommodations={allAccommodationsList}
        selectedStay={selectedStay}
        onSelectStay={handleSelectStay}
        isLoadingMapStays={isLoadingMapStays}
        onRefreshMapStays={fetchAllGalleMapStays}
      />

      {/* DB Verified Quick Booking Strip */}
      {dbAccommodations.length > 0 && (
        <section style={{ maxWidth: "1200px", margin: "0 auto 40px", padding: "0 20px" }}>
          <div
            style={{
              padding: "20px",
              borderRadius: "16px",
              background: "rgba(2, 132, 199, 0.08)",
              border: "1px solid rgba(2, 132, 199, 0.25)",
            }}
          >
            <h3 style={{ marginTop: 0 }}>🏨 Instant Reservation — Verified Galle Partner Stays</h3>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              {dbAccommodations.map((stay) => (
                <button
                  key={stay._id || stay.id}
                  type="button"
                  className="details-btn"
                  onClick={() => {
                    if (!user) {
                      showToast("🔐 Please Sign In to book a stay", "info");
                      setIsAuthOpen(true);
                    } else {
                      setBookingStay(stay);
                    }
                  }}
                >
                  📅 Book {stay.name} ({stay.priceDisplay})
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 03: PERSONALIZED TRIP PLANNER */}
      <TripPlanner
        destinations={visitingPlacesList}
        customTrip={customTrip}
        selectedStay={selectedStay}
        onRemoveFromTrip={handleRemoveFromTrip}
        onSelectItinerary={setActiveItinerary}
      />

      {activeItinerary.length > 0 && (
        <div className="save-plan-bar">
          <div>
            <strong>Current Itinerary Ready ({activeItinerary.length} stops)</strong>
            <span>Save this plan to your account to reopen or edit anytime.</span>
          </div>
          <button className="generate-btn" style={{ width: "auto" }} onClick={handleSavePlan}>
            💾 Save Travel Plan
          </button>
        </div>
      )}

      {/* SECTION 04: INTERACTIVE ROUTE MAP */}
      <GalleMap
        destinations={selectedStay ? [...visitingPlacesList, selectedStay] : visitingPlacesList}
        activeItinerary={selectedStay ? [...activeItinerary, selectedStay] : activeItinerary}
      />

      {/* SECTION 05: USER DASHBOARD (SAVED PLANS & BOOKINGS) */}
      <section className="saved-section" id="saved">
        <div className="planner-heading">
          <span className="section-label">05 • PERSONAL TRAVEL DASHBOARD</span>
          <h2>Your Saved Plans & Accommodation Bookings</h2>
          <p>
            {user
              ? `Signed in as ${user.name} (${user.email})`
              : "Sign in to sync your saved itineraries and reservation statuses across devices."}
          </p>
        </div>

        {user && bookings.length > 0 && (
          <div style={{ maxWidth: "1100px", margin: "0 auto 30px" }}>
            <h3>📋 Your Accommodation Reservations</h3>
            <div className="saved-grid">
              {bookings.map((b) => (
                <div className="saved-card" key={b._id}>
                  <div className="saved-card-top">
                    <h3>{b.accommodation?.name || "Galle Stay"}</h3>
                    <small
                      style={{
                        fontWeight: "bold",
                        color:
                          b.status === "Confirmed"
                            ? "#16a34a"
                            : b.status === "Cancelled"
                            ? "#dc2626"
                            : "#d97706",
                      }}
                    >
                      Status: {b.status}
                    </small>
                  </div>
                  <p>
                    Check-in: <strong>{b.checkIn}</strong> → Check-out: <strong>{b.checkOut}</strong> • {b.guests}{" "}
                    Guests
                  </p>
                  <p>Total: LKR {b.totalPrice?.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {savedPlans.length === 0 ? (
          <p className="no-results">
            {user
              ? "No saved plans yet. Generate an itinerary above and click 'Save Travel Plan'."
              : "Sign in to view and save your personal travel plans."}
          </p>
        ) : (
          <div className="saved-grid">
            {savedPlans.map((plan) => (
              <div className="saved-card" key={plan.id}>
                <div className="saved-card-top">
                  <h3>{plan.name}</h3>
                  <small>Saved on {plan.createdAt}</small>
                </div>
                <p>{plan.stops.map((s) => s.name).join(" → ")}</p>
                <div className="saved-actions">
                  <button className="details-btn" onClick={() => handleEditOrLoadPlan(plan)}>
                    ✏️ Reopen & Edit Plan
                  </button>
                  <button className="remove-stop-btn" onClick={() => handleDeletePlan(plan.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="footer" id="contact">
        <div className="footer-container">
          <div className="footer-brand">
            <a href="#home" className="logo footer-logo">
              <span className="logo-icon">✈</span>
              Smart<span>Travel</span>
            </a>
            <p>
              Full-stack MERN personalized travel planning platform with Role-Based Access Control,
              live OpenStreetMap integration, and budget estimation.
            </p>
            <span className="pilot-badge">🇱🇰 Pilot Area: Galle, Sri Lanka</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="copyright">
            © 2026 SmartTravel • Final Year Project Edition (Galle Pilot). All rights reserved.
          </span>
          <a href="#home" className="back-to-top-btn">↑ Back to Top</a>
        </div>
      </footer>
    </div>
  );
}

export default App;