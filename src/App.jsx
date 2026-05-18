import { useState, useEffect, useRef } from 'react';
import {
  HeartPulse,
  Activity,
  MapPin,
  Phone,
  Compass,
  Filter,
  Search,
  AlertTriangle,
  Clock,
  Star,
  Navigation,
  Grid,
  List,
  Shield,
  ShieldAlert,
  Volume2,
  VolumeX,
  Locate,
  ArrowRight,
  Expand,
  Shrink,
  Check,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  User,
  Radio,
  X,
  Flame,
  Truck,
  MessageSquare,
  Send,
  Eye
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// ==========================================
// MOCK FACILITY RAW OFFSETS (FROM USER POSITION)
// ==========================================
const HOSPITAL_OFFSETS = [
  { 
    name: "Metro General Hospital & Trauma Center", 
    dLat: 0.008, 
    dLng: -0.012, 
    services: ["ICU Available", "24/7 Emergency", "Ambulance", "Trauma Center", "Pediatric"], 
    phone: "tel:102", 
    emoji: "🏥", 
    waitTime: 5, 
    rating: 4.8, 
    openNow: true, 
    details: "Level 1 Trauma center. High priority cardiac, neurological, and emergency surgery critical care units. 4 active trauma bays.", 
    address: "88 Medical Boulevard, Central District" 
  },
  { 
    name: "St. Jude Emergency Clinic", 
    dLat: -0.005, 
    dLng: 0.010, 
    services: ["Ambulance", "Pediatric", "24/7 Emergency"], 
    phone: "tel:+15550122", 
    emoji: "🏥", 
    waitTime: 15, 
    rating: 4.5, 
    openNow: true, 
    details: "Dedicated children's emergency ward with specialized pediatric surgeons and rapid asthma nebulization units.", 
    address: "244 Pine Ave, Northside" 
  },
  { 
    name: "Apex ICU & Cardiology Care", 
    dLat: 0.012, 
    dLng: 0.005, 
    services: ["ICU Available", "24/7 Emergency", "Trauma Center"], 
    phone: "tel:+15550144", 
    emoji: "🏥", 
    waitTime: 8, 
    rating: 4.9, 
    openNow: true, 
    details: "State-of-the-art cardiovascular ICU, emergency angioplasty, and high-frequency ventilation units.", 
    address: "71 Heart Way, East Plaza" 
  },
  { 
    name: "City Central Blood Bank", 
    dLat: -0.008, 
    dLng: -0.006, 
    services: ["Blood Bank"], 
    phone: "tel:+15550177", 
    emoji: "🩸", 
    waitTime: 0, 
    rating: 4.6, 
    openNow: true, 
    details: "All major blood groups and platelets available. Direct transfusion and fast-tracking for emergency requests.", 
    address: "12 Transfusion Rd, Sector 4" 
  },
  { 
    name: "Grace Pediatric Hospital", 
    dLat: 0.004, 
    dLng: 0.014, 
    services: ["Pediatric", "Ambulance", "24/7 Emergency"], 
    phone: "tel:+15550188", 
    emoji: "🏥", 
    waitTime: 20, 
    rating: 4.7, 
    openNow: true, 
    details: "Full specialty support for neonatal emergencies, PICU, and acute pediatric illness treatment.", 
    address: "402 Toddler Lane, West Gardens" 
  },
  { 
    name: "Red Cross 24/7 Pharmacy", 
    dLat: -0.012, 
    dLng: 0.003, 
    services: ["24/7 Emergency", "Pharmacy"], 
    phone: "tel:+15550155", 
    emoji: "💊", 
    waitTime: 2, 
    rating: 4.4, 
    openNow: true, 
    details: "Fully stocked emergency medications, oxygen cylinders, critical life-support drugs, and IV fluids.", 
    address: "109 Remedy Ave, Downtown" 
  },
  { 
    name: "Mercy Specialist Hospital", 
    dLat: 0.010, 
    dLng: -0.008, 
    services: ["ICU Available", "Trauma Center", "Pediatric"], 
    phone: "tel:+15550166", 
    emoji: "🏥", 
    waitTime: 35, 
    rating: 4.2, 
    openNow: false, 
    details: "Restricted outpatient hours. Emergency wing operating under high-priority phone request only.", 
    address: "55 Mercy Dr, South Gate" 
  },
  { 
    name: "LifeLine Ambulance Depot", 
    dLat: -0.003, 
    dLng: -0.015, 
    services: ["Ambulance", "24/7 Emergency"], 
    phone: "tel:102", 
    emoji: "🚑", 
    waitTime: 3, 
    rating: 4.9, 
    openNow: true, 
    details: "Active emergency vehicle dispatch hub. ALS (Advanced Life Support) paramedic ambulances on standby.", 
    address: "9 Rapid Drive, Central Hub" 
  }
];

// ==========================================
// INITIAL AMBULANCES DATA
// ==========================================
const INITIAL_AMBULANCES = [
  { id: "AMB-007", driver: "Sarah Jenkins", status: "Available", eta: 3, distance: 0.5 },
  { id: "AMB-101", driver: "Michael Chang", status: "On Call", eta: 8, distance: 2.1 },
  { id: "AMB-202", driver: "Carlos Gomez", status: "Returning", eta: 12, distance: 3.4 },
  { id: "AMB-303", driver: "David Smith", status: "Available", eta: 4, distance: 1.2 },
  { id: "AMB-404", driver: "Jessica Taylor", status: "Available", eta: 6, distance: 1.8 }
];

export default function App() {
  // Sandbox Switch State
  const [currentPortal, setCurrentPortal] = useState("citizen"); // citizen, dispatcher

  // Geolocation & Map States
  const [userCoords, setUserCoords] = useState(null); // [lat, lng]
  const [locationStatus, setLocationStatus] = useState("loading"); // loading, success, fallback
  const [isFullscreenMap, setIsFullscreenMap] = useState(false);
  const [viewMode, setViewMode] = useState("map"); // map (Map Front), list (List Front)

  // Facilities & Active Route States
  const [facilities, setFacilities] = useState([]);
  const [filteredFacilities, setFilteredFacilities] = useState([]);
  const [nearestHospital, setNearestHospital] = useState(null);
  const [selectedFacility, setSelectedFacility] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [emergencyType, setEmergencyType] = useState("All");
  const [urgency, setUrgency] = useState("Normal"); // Critical, Urgent, Normal
  const [selectedFilters, setSelectedFilters] = useState([]);

  // Live Ambulances State
  const [ambulances, setAmbulances] = useState(INITIAL_AMBULANCES);

  // ADVANCED ROAD ROUTING & LIVE MOVEMENT DISPATCH
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchAmbulance, setDispatchAmbulance] = useState(null);
  const [dispatchRoute, setDispatchRoute] = useState([]);
  const [dispatchRouteIndex, setDispatchRouteIndex] = useState(0);
  const [dispatchAmbulanceCoords, setDispatchAmbulanceCoords] = useState(null);
  const [dispatchEta, setDispatchEta] = useState(0);
  const [dispatchDistance, setDispatchDistance] = useState(0);
  const [arrivalBanner, setArrivalBanner] = useState(null);

  // General App Utilities
  const [currentTime, setCurrentTime] = useState(new Date());
  const [audioFeedback, setAudioFeedback] = useState(true);
  const [activeCall, setActiveCall] = useState(null); // Simulated emergency dialer
  const [callTimer, setCallTimer] = useState(null);
  const [liveLogs, setLiveLogs] = useState([
    "Satellite emergency grid operational.",
    "Awaiting secure geolocation synchronization.",
    "Level-1 trauma teams on standby."
  ]);

  // ==========================================
  // CITIZEN SPECIFIC STATE VARIABLES
  // ==========================================
  const [manualDescription, setManualDescription] = useState("");
  const [triageStep, setTriageStep] = useState(null); // "Ambulance", "Fire", "Police" active triage popup
  const [citizenIncident, setCitizenIncident] = useState(null); // Active filed incident { id, type, description, checklist, coords, status }
  const [dispatcherActiveAlert, setDispatcherActiveAlert] = useState(null); // Floating strobe notification on dispatcher dashboard
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [triageChecklist, setTriageChecklist] = useState({
    item1: false,
    item2: false,
    item3: false
  });
  const [silentMode, setSilentMode] = useState(false); // Covert mode for Police security

  // Leaflet Map Refs (Dispatcher Map)
  const dispatcherMapRef = useRef(null);
  const dispatcherMarkersRef = useRef(null);
  const dispatcherRouteLineRef = useRef(null);

  // Leaflet Map Refs (Citizen Map)
  const citizenMapRef = useRef(null);
  const citizenMarkersRef = useRef(null);
  const citizenRouteLineRef = useRef(null);

  // Sound Synth Generator (Alert beeps)
  const playBeep = (freq, duration, type = "sine") => {
    if (!audioFeedback || silentMode) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = type;
      oscillator.frequency.value = freq;
      gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // AudioContext fails gracefully
    }
  };

  // Pulse clicker sound for CPR Beeper (100 BPM rhythm compression guide)
  useEffect(() => {
    if (triageStep !== "Ambulance" || !audioFeedback) return;

    const cprTimer = setInterval(() => {
      playBeep(620, 0.08, "triangle");
    }, 600); // 100 compressions per minute = exactly 600ms per beat!

    return () => clearInterval(cprTimer);
  }, [triageStep, audioFeedback, silentMode]);

  // Haversine Distance Calculator
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Real road route fetcher (Try OSRM public API, fall back to zigzag mock)
  const fetchRoute = async (start, end) => {
    const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("OSRM Routing API failed");
    const data = await response.json();
    if (data.routes && data.routes.length > 0) {
      // GeoJSON has coordinates in [lng, lat], map to [lat, lng] for Leaflet
      const coords = data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]]);
      return {
        coordinates: coords,
        distance: data.routes[0].distance / 1000, // meters to km
        duration: data.routes[0].duration / 60 // seconds to mins
      };
    }
    throw new Error("No route coordinates returned");
  };

  // Mock road coordinates generator (Zigzag noise overlay)
  const generateMockRoadRoute = (start, end) => {
    const coords = [];
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      let lat = start[0] + (end[0] - start[0]) * t;
      let lng = start[1] + (end[1] - start[1]) * t;
      
      // Inject turns/zigzag noise
      if (i > 0 && i < steps) {
        const angle = t * Math.PI * 6; // 3 complete turns
        const amplitude = 0.0016; 
        lat += Math.sin(angle) * amplitude;
        lng += Math.cos(angle) * amplitude;
      }
      coords.push([lat, lng]);
    }
    return coords;
  };

  // Clock Update & Live Feed Simulator
  useEffect(() => {
    const clockInterval = setInterval(() => setCurrentTime(new Date()), 1000);

    const logInterval = setInterval(() => {
      const logs = [
        "AMB-101 reported road delay on Sector 5 - rerouting initiated.",
        "Blood stocks replenished: O-Negative supply fully STABLE.",
        "St. Jude Emergency Clinic wait-time reported drop: now 10 mins.",
        "Metro General Trauma ICU reports 2 empty specialty critical care beds.",
        "National Health Line (104) dispatch traffic: NORMAL.",
        "Oxygen canister inventory checked at Red Cross Pharmacy: 100% capacity."
      ];
      const randomLog = logs[Math.floor(Math.random() * logs.length)];
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLiveLogs(prev => [`[${ts}] ${randomLog}`, ...prev.slice(0, 3)]);
    }, 15000);

    return () => {
      clearInterval(clockInterval);
      clearInterval(logInterval);
    };
  }, []);

  // Geolocation detector
  const detectLocation = () => {
    setLocationStatus("loading");
    playBeep(660, 0.1);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserCoords([latitude, longitude]);
          setLocationStatus("success");
          
          const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          setLiveLogs(prev => [`[${ts}] Geolocation synchronized successfully at (${latitude.toFixed(4)}, ${longitude.toFixed(4)}).`, ...prev]);
          playBeep(880, 0.2);
        },
        (error) => {
          console.error("Geolocation failed:", error);
          // Fallback to Bangalore standard coordinates
          setUserCoords([12.9716, 77.5946]);
          setLocationStatus("fallback");
          
          const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          setLiveLogs(prev => [`[${ts}] Geolocation blocked or failed. Loaded Bangalore Tech District as base.`, ...prev]);
          playBeep(440, 0.3, "sawtooth");
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 }
      );
    } else {
      setUserCoords([12.9716, 77.5946]);
      setLocationStatus("fallback");
      playBeep(440, 0.3, "sawtooth");
    }
  };

  // Initial trigger for Geolocation
  useEffect(() => {
    detectLocation();
  }, []);

  // Compute facility positions relative to Geolocation coordinates
  useEffect(() => {
    if (!userCoords) return;

    const [uLat, uLng] = userCoords;
    const computed = HOSPITAL_OFFSETS.map((h, i) => {
      const lat = uLat + h.dLat;
      const lng = uLng + h.dLng;
      const dist = getDistance(uLat, uLng, lat, lng);
      
      return {
        ...h,
        id: i + 1,
        lat,
        lng,
        distance: parseFloat(dist.toFixed(1))
      };
    });

    // Sort by distance (closest first)
    computed.sort((a, b) => a.distance - b.distance);
    setFacilities(computed);
    
    if (computed.length > 0) {
      setNearestHospital(computed[0]);
    }
  }, [userCoords]);

  // Dynamically filter facilities based on search queries, emergency tags, and chips
  useEffect(() => {
    let result = facilities;

    // 1. Search Query text match
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(f => 
        f.name.toLowerCase().includes(q) ||
        f.address.toLowerCase().includes(q) ||
        f.services.some(s => s.toLowerCase().includes(q))
      );
    }

    // 2. Dropdown emergency type mapping
    if (emergencyType !== "All") {
      const typeLower = emergencyType.toLowerCase();
      result = result.filter(f => {
        if (typeLower === "ambulance" && f.services.includes("Ambulance")) return true;
        if (typeLower === "icu" && f.services.includes("ICU Available")) return true;
        if (typeLower === "blood bank" && f.services.includes("Blood Bank")) return true;
        if (typeLower === "emergency care" && f.services.includes("24/7 Emergency")) return true;
        if (typeLower === "specialist doctor" && (f.services.includes("Trauma Center") || f.services.includes("ICU Available"))) return true;
        if (typeLower === "pharmacy" && f.services.includes("Pharmacy")) return true;
        return false;
      });
    }

    // 3. Active filter chips tag matching
    if (selectedFilters.length > 0) {
      result = result.filter(f => 
        selectedFilters.every(tag => f.services.includes(tag))
      );
    }

    // 4. If urgency is critical, prioritize wait times and nearest distance
    if (urgency === "Critical") {
      result = [...result].sort((a, b) => {
        if (a.openNow && !b.openNow) return -1;
        if (!a.openNow && b.openNow) return 1;
        return (a.distance * 3 + a.waitTime) - (b.distance * 3 + b.waitTime);
      });
    }

    setFilteredFacilities(result);
  }, [searchQuery, emergencyType, selectedFilters, facilities, urgency]);

  // Status auto-refresh for ambulances (Every 30 seconds)
  useEffect(() => {
    const ambulanceTimer = setInterval(() => {
      if (isDispatching) return; // Keep dispatched active status lock intact
      
      setAmbulances(prev => 
        prev.map(amb => {
          const rand = Math.random();
          let nextStatus = amb.status;
          let nextEta = amb.eta;
          let nextDistance = amb.distance;

          if (rand < 0.35) {
            nextStatus = "Available";
            nextEta = Math.floor(Math.random() * 5) + 1;
            nextDistance = parseFloat((Math.random() * 1.5).toFixed(1));
          } else if (rand < 0.70) {
            nextStatus = "On Call";
            nextEta = Math.floor(Math.random() * 15) + 4;
            nextDistance = parseFloat((Math.random() * 4).toFixed(1));
          } else {
            nextStatus = "Returning";
            nextEta = Math.floor(Math.random() * 10) + 5;
            nextDistance = parseFloat((Math.random() * 3).toFixed(1));
          }

          return { ...amb, status: nextStatus, eta: nextEta, distance: nextDistance };
        })
      );
      
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLiveLogs(prev => [`[${ts}] Ambulances status updated via regional telemetry relay.`, ...prev]);
    }, 30000);

    return () => clearInterval(ambulanceTimer);
  }, [isDispatching]);

  // Dynamic status counters for Donut Chart
  const getAmbulanceStats = () => {
    const stats = { Available: 0, "On Call": 0, Returning: 0 };
    ambulances.forEach(a => {
      stats[a.status] = (stats[a.status] || 0) + 1;
    });
    return [
      { name: "Available", value: stats.Available, color: "#10b981" },
      { name: "On Call", value: stats["On Call"], color: "#ef4444" },
      { name: "Returning", value: stats.Returning, color: "#f59e0b" }
    ];
  };

  // ==========================================
  // DISPATCH AUTOMATION & ROAD ANIMATION LOOP
  // ==========================================
  const triggerAmbulanceDispatch = (customTargetCoords = null) => {
    if (isDispatching) return;
    
    playBeep(800, 0.15, "triangle");
    setTimeout(() => playBeep(1200, 0.2, "sine"), 80);

    // Find nearest available ambulance
    const available = ambulances.filter(a => a.status === "Available");
    if (available.length === 0) {
      alert("No ambulances currently Available. Alerting national backup.");
      return;
    }
    
    available.sort((a, b) => a.distance - b.distance);
    const target = available[0];
    
    const startCoords = nearestHospital 
      ? [nearestHospital.lat, nearestHospital.lng] 
      : [userCoords[0] + 0.008, userCoords[1] - 0.012];
    
    // Dispatch either to the active citizen incident or user's base coordinates
    const endCoords = customTargetCoords || userCoords;

    setIsDispatching(true);
    setDispatchAmbulance(target);
    setArrivalBanner(null);

    // Set ambulance to On Call immediately
    setAmbulances(prev => 
      prev.map(a => a.id === target.id ? { ...a, status: "On Call" } : a)
    );

    if (citizenIncident) {
      setCitizenIncident(prev => prev ? { ...prev, status: "En-Route" } : null);
    }

    // Fetch real road route or fall back to zigzag mock
    fetchRoute(startCoords, endCoords)
      .then(route => {
        setDispatchRoute(route.coordinates);
        setDispatchRouteIndex(0);
        setDispatchAmbulanceCoords(route.coordinates[0]);
        setDispatchEta(Math.ceil(route.duration));
        setDispatchDistance(route.distance);
        
        const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setLiveLogs(prev => [`[${ts}] En-route GPS locked. True Driving distance: ${route.distance.toFixed(1)} km.`, ...prev]);
      })
      .catch(err => {
        console.warn("Routing API failed, loading zigzag backup:", err);
        const backupCoords = generateMockRoadRoute(startCoords, endCoords);
        const dist = getDistance(startCoords[0], startCoords[1], endCoords[0], endCoords[1]) * 1.28; // curve overhead
        setDispatchRoute(backupCoords);
        setDispatchRouteIndex(0);
        setDispatchAmbulanceCoords(backupCoords[0]);
        setDispatchEta(Math.ceil(dist * 2.2 + 2)); 
        setDispatchDistance(dist);
        
        const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setLiveLogs(prev => [`[${ts}] Sat-link proxy active. Local backup road route loaded.`, ...prev]);
      });
  };

  // Smooth movement interval controller
  useEffect(() => {
    if (!isDispatching || dispatchRoute.length === 0) return;

    const interval = setInterval(() => {
      setDispatchRouteIndex(prev => {
        const next = prev + 1;
        if (next >= dispatchRoute.length) {
          clearInterval(interval);
          
          // Arrived!
          setIsDispatching(false);
          setArrivalBanner(`🚑 ${dispatchAmbulance.id} (${dispatchAmbulance.driver}) has arrived at your location!`);
          playBeep(1200, 0.6, "sine");
          
          // Update ambulance card states
          setAmbulances(prevAmbs => 
            prevAmbs.map(a => a.id === dispatchAmbulance.id ? { ...a, status: "Available", distance: 0, eta: 0 } : a)
          );

          if (citizenIncident) {
            setCitizenIncident(prev => prev ? { ...prev, status: "Arrived" } : null);
          }

          // Clear routes
          setDispatchRoute([]);
          setDispatchAmbulanceCoords(null);

          // Dismiss banner in 10s
          setTimeout(() => setArrivalBanner(null), 10000);
          return prev;
        }

        const nextCoords = dispatchRoute[next];
        setDispatchAmbulanceCoords(nextCoords);

        // Linear ratio simulation for smooth countdown of ETA and Distance
        const ratio = (dispatchRoute.length - next) / dispatchRoute.length;
        const initialEta = Math.ceil(dispatchDistance * 2.2 + 2);
        
        const currentEta = Math.max(1, Math.ceil(initialEta * ratio));
        const currentDist = Math.max(0, dispatchDistance * ratio);

        setDispatchEta(currentEta);
        setDispatchDistance(currentDist);

        // Keep local ambulance card updated
        setAmbulances(prevAmbs => 
          prevAmbs.map(a => a.id === dispatchAmbulance.id ? { 
            ...a, 
            distance: parseFloat(currentDist.toFixed(1)),
            eta: currentEta
          } : a)
        );

        return next;
      });
    }, 1200); // Drives a step along the road every 1.2s

    return () => clearInterval(interval);
  }, [isDispatching, dispatchRoute, dispatchDistance, dispatchAmbulance, citizenIncident]);

  // Urgency theme modifiers
  const handleUrgencyChange = (level) => {
    setUrgency(level);
    if (level === "Critical") {
      playBeep(880, 0.3, "sawtooth");
      setTimeout(() => playBeep(660, 0.2, "sawtooth"), 120);
      setSelectedFilters(["24/7 Emergency", "ICU Available"]);
    } else if (level === "Urgent") {
      playBeep(587, 0.2, "sine");
      setSelectedFilters(["24/7 Emergency"]);
    } else {
      playBeep(440, 0.1, "sine");
      setSelectedFilters([]);
    }
  };

  // Direct Bypass Helplines calling simulator
  const triggerSpeedDial = (label, number) => {
    if (activeCall) {
      clearInterval(callTimer);
      setActiveCall(null);
    }
    
    playBeep(987, 0.08, "sine");
    setTimeout(() => playBeep(1318, 0.15, "sine"), 60);

    let time = 4;
    setActiveCall({ label, number, countdown: time });

    const timer = setInterval(() => {
      time -= 1;
      if (time <= 0) {
        clearInterval(timer);
        setActiveCall(prev => prev ? { ...prev, countdown: 0 } : null);
        playBeep(1400, 0.6);
      } else {
        setActiveCall(prev => prev ? { ...prev, countdown: time } : null);
        playBeep(880, 0.06);
      }
    }, 1000);

    setCallTimer(timer);
  };

  // ==========================================
  // CITIZEN INCIDENT DIALOGUE LOGIC
  // ==========================================
  const selectDepartmentTriage = (dept) => {
    playBeep(520, 0.1, "sine");
    setTriageStep(dept);
    setTriageChecklist({ item1: false, item2: false, item3: false });
    
    // Set standard bot chat introduction
    setChatMessages([
      { sender: "system", text: "🔒 Encrypted Sat-Link initialized. GPS location locked." },
      { sender: "bot", text: `Emergency dispatch line open for ${dept.toUpperCase()}. Please report your status below.` }
    ]);
  };

  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;
    
    playBeep(700, 0.06);
    const userMsg = { sender: "user", text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");

    // Simulate dispatcher responsive typing
    setTimeout(() => {
      playBeep(500, 0.08);
      const responses = [
        "Received. GPS link verified. paramedics are reviewing triage checklists.",
        "Understood. Security teams are syncing active logs.",
        "Data received. Do not hang up or leave the application window.",
        "System registry logged. Keep checking evacuation instructions below."
      ];
      setChatMessages(prev => [...prev, { sender: "bot", text: responses[Math.floor(Math.random() * responses.length)] }]);
    }, 1000);
  };

  const transmitIncidentSignal = () => {
    playBeep(900, 0.2, "sine");
    setTimeout(() => playBeep(1300, 0.3, "sine"), 100);

    const desc = manualDescription.trim() || `${triageStep} Emergency: Active triage logged.`;
    const newInc = {
      id: `INC-${Math.floor(100 + Math.random() * 900)}`,
      type: triageStep,
      description: desc,
      checklist: { ...triageChecklist },
      coords: userCoords || [12.9716, 77.5946],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "Pending Dispatch"
    };

    setCitizenIncident(newInc);
    setDispatcherActiveAlert(newInc); // Fires blinking strobe notification in Admin portal
    setTriageStep(null);
    setManualDescription("");
  };

  const handleAlertResolution = () => {
    // Dispatcher clicks the alert to activate the protocol
    if (!dispatcherActiveAlert) return;
    
    playBeep(980, 0.15, "triangle");
    
    // Force center Leaflet map to the incident coordinates
    if (dispatcherMapRef.current && dispatcherActiveAlert.coords) {
      dispatcherMapRef.current.setView(dispatcherActiveAlert.coords, 15);
    }
    
    // Auto trigger road routing dispatch immediately
    triggerAmbulanceDispatch(dispatcherActiveAlert.coords);
    
    // Dismiss the flashing strobe alert banner
    setDispatcherActiveAlert(null);
  };

  const handleResetCitizenState = () => {
    playBeep(330, 0.1);
    setCitizenIncident(null);
    setIsDispatching(false);
    setDispatchRoute([]);
    setDispatchAmbulanceCoords(null);
    setArrivalBanner(null);
  };

  // ==========================================
  // DISPATCHER LEAFLET MAP LIFECYCLE
  // ==========================================
  useEffect(() => {
    if (currentPortal !== "dispatcher" || viewMode !== "map" || !window.L || !userCoords) return;
    
    const container = document.getElementById("dispatcher-map");
    if (!container) return;

    // Initialize Map Object
    const map = window.L.map('dispatcher-map', {
      zoomControl: true,
      fadeAnimation: true
    }).setView(userCoords, 14);

    // Add CartoDB Dark Matter tile layer
    window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap, © CartoDB'
    }).addTo(map);

    const markersGroup = window.L.layerGroup().addTo(map);
    dispatcherMapRef.current = map;
    dispatcherMarkersRef.current = markersGroup;

    return () => {
      if (dispatcherMapRef.current) {
        dispatcherMapRef.current.remove();
        dispatcherMapRef.current = null;
        dispatcherMarkersRef.current = null;
        dispatcherRouteLineRef.current = null;
      }
    };
  }, [currentPortal, viewMode, userCoords]);

  // Synchronize Markers & Lines on Dispatcher Map
  useEffect(() => {
    const map = dispatcherMapRef.current;
    const markersGroup = dispatcherMarkersRef.current;
    if (!map || !markersGroup) return;

    // Clear old marker/line layers
    markersGroup.clearLayers();
    if (dispatcherRouteLineRef.current) {
      map.removeLayer(dispatcherRouteLineRef.current);
      dispatcherRouteLineRef.current = null;
    }

    // 1. User pulsing blue marker
    const userDivIcon = window.L.divIcon({
      className: 'pulsing-blue-dot-container',
      html: '<div class="pulsing-blue-dot"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    window.L.marker(userCoords, { icon: userDivIcon })
      .addTo(markersGroup)
      .bindPopup(`<div class="p-1.5 text-center text-slate-100 font-sans font-bold">📍 You are here</div>`);

    // 2. Render Clinics/Hospitals as markers
    filteredFacilities.forEach(f => {
      const isNearest = nearestHospital && f.id === nearestHospital.id;
      
      const customIcon = window.L.divIcon({
        className: 'custom-facility-marker',
        html: `
          <div class="flex items-center justify-center w-8 h-8 rounded-full border border-white text-base shadow-lg shadow-black/80 transition-all hover:scale-110 cursor-pointer ${
            isNearest 
              ? 'bg-emerald-500 border-2 animate-bounce shadow-emerald-900/50' 
              : 'bg-red-600 shadow-red-950/40'
          }">
            ${f.emoji}
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const popupHTML = `
        <div class="p-2 text-left w-52">
          <div class="flex items-center gap-1.5 mb-1 text-slate-100">
            <span class="text-base">${f.emoji}</span>
            <strong class="text-sm font-bold font-sans">${f.name}</strong>
          </div>
          <p class="text-[11px] font-mono text-slate-400 mb-2">
            ${isNearest ? '✅ Nearest Clinic | ' : ''}Distance: ${f.distance} km
          </p>
          <div class="flex flex-wrap gap-1 mb-3">
            ${f.services.slice(0, 3).map(s => `<span class="text-[8px] font-mono font-bold bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">${s}</span>`).join('')}
          </div>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}" target="_blank" rel="noopener noreferrer" class="block text-center text-[11px] font-mono font-bold bg-red-600 hover:bg-red-500 text-white py-1.5 rounded-lg transition-all">
            🧭 GOOGLE MAPS DIRECTIONS
          </a>
        </div>
      `;

      window.L.marker([f.lat, f.lng], { icon: customIcon })
        .addTo(markersGroup)
        .bindPopup(popupHTML)
        .on('click', () => {
          setSelectedFacility(f);
          playBeep(520, 0.08);
        });
    });

    // 3. Draw polyline to nearest hospital (When not actively dispatching)
    if (nearestHospital && !isDispatching) {
      const nearestCoords = [nearestHospital.lat, nearestHospital.lng];
      const routeLine = window.L.polyline([userCoords, nearestCoords], {
        color: '#10b981',
        weight: 3,
        dashArray: '6, 6',
        opacity: 0.8
      }).addTo(map);

      dispatcherRouteLineRef.current = routeLine;
    }

    // 4. DRAW REAL ROAD ROUTE & ANIMATED AMBULANCE MARKER
    if (isDispatching && dispatchRoute.length > 0) {
      // Draw actual road line
      const roadLine = window.L.polyline(dispatchRoute, {
        color: '#10b981', // green
        weight: 5,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      dispatcherRouteLineRef.current = roadLine;

      // Draw moving ambulance
      if (dispatchAmbulanceCoords) {
        const ambIcon = window.L.divIcon({
          className: 'custom-dispatch-ambulance-marker',
          html: `
            <div class="flex items-center justify-center w-10 h-10 rounded-full bg-red-600 border-2 border-white text-lg shadow-2xl animate-pulse shadow-red-950/60 ring-2 ring-red-500/30">
              🚑
            </div>
          `,
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        });

        const popupText = `
          <div class="p-2 text-left w-48 font-sans">
            <div class="flex items-center gap-1.5 mb-1 text-slate-100">
              <strong class="text-xs font-bold font-mono">🚑 DISPATCHED: ${dispatchAmbulance.id}</strong>
            </div>
            <p class="text-[10px] text-slate-450 font-mono">Driver: ${dispatchAmbulance.driver}</p>
            <div class="pt-1.5 mt-1.5 border-t border-slate-800 text-[10px] font-mono leading-relaxed">
              ETA: <span class="text-emerald-400 font-bold">${dispatchEta} mins</span><br/>
              Dist: <span class="text-slate-200 font-bold">${dispatchDistance.toFixed(1)} km</span>
            </div>
          </div>
        `;

        const ambMarker = window.L.marker(dispatchAmbulanceCoords, { icon: ambIcon })
          .addTo(markersGroup)
          .bindPopup(popupText);
        
        // Auto-open dispatch popup as it moves
        ambMarker.openPopup();
      }
    }
  }, [userCoords, filteredFacilities, nearestHospital, isDispatching, dispatchRoute, dispatchAmbulanceCoords, dispatchEta, dispatchDistance]);


  // ==========================================
  // CITIZEN LEAFLET MAP LIFECYCLE
  // ==========================================
  useEffect(() => {
    if (currentPortal !== "citizen" || !citizenIncident || !window.L || !userCoords) return;

    const container = document.getElementById("citizen-map");
    if (!container) return;

    // Initialize Map Object
    const map = window.L.map('citizen-map', {
      zoomControl: true,
      fadeAnimation: true
    }).setView(userCoords, 14);

    // Add CartoDB Dark Matter tile layer
    window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap, © CartoDB'
    }).addTo(map);

    const markersGroup = window.L.layerGroup().addTo(map);
    citizenMapRef.current = map;
    citizenMarkersRef.current = markersGroup;

    return () => {
      if (citizenMapRef.current) {
        citizenMapRef.current.remove();
        citizenMapRef.current = null;
        citizenMarkersRef.current = null;
        citizenRouteLineRef.current = null;
      }
    };
  }, [currentPortal, citizenIncident, userCoords]);

  // Synchronize Markers & Lines on Citizen Map
  useEffect(() => {
    const map = citizenMapRef.current;
    const markersGroup = citizenMarkersRef.current;
    if (!map || !markersGroup) return;

    // Clear old marker/line layers
    markersGroup.clearLayers();
    if (citizenRouteLineRef.current) {
      map.removeLayer(citizenRouteLineRef.current);
      citizenRouteLineRef.current = null;
    }

    // 1. User pulsing distress location marker
    const userDivIcon = window.L.divIcon({
      className: 'pulsing-blue-dot-container',
      html: '<div class="pulsing-blue-dot"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    window.L.marker(userCoords, { icon: userDivIcon })
      .addTo(markersGroup)
      .bindPopup(`<div class="p-1.5 text-center text-slate-100 font-sans font-bold">📍 Your Distress Location</div>`);

    // 2. DRAW REAL ROAD ROUTE & ANIMATED AMBULANCE MARKER
    if (isDispatching && dispatchRoute.length > 0) {
      // Draw actual road line
      const roadLine = window.L.polyline(dispatchRoute, {
        color: '#10b981', // green
        weight: 5,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      citizenRouteLineRef.current = roadLine;

      // Draw moving ambulance
      if (dispatchAmbulanceCoords) {
        const ambIcon = window.L.divIcon({
          className: 'custom-dispatch-ambulance-marker',
          html: `
            <div class="flex items-center justify-center w-10 h-10 rounded-full bg-red-600 border-2 border-white text-lg shadow-2xl animate-pulse shadow-red-950/60 ring-2 ring-red-500/30">
              🚑
            </div>
          `,
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        });

        const popupText = `
          <div class="p-2 text-left w-48 font-sans">
            <div class="flex items-center gap-1.5 mb-1 text-slate-100">
              <strong class="text-xs font-bold font-mono">🚑 DISPATCHED: ${dispatchAmbulance.id}</strong>
            </div>
            <p class="text-[10px] text-slate-450 font-mono">Driver: ${dispatchAmbulance.driver}</p>
            <div class="pt-1.5 mt-1.5 border-t border-slate-800 text-[10px] font-mono leading-relaxed">
              ETA: <span class="text-emerald-400 font-bold">${dispatchEta} mins</span><br/>
              Dist: <span class="text-slate-200 font-bold">${dispatchDistance.toFixed(1)} km</span>
            </div>
          </div>
        `;

        const ambMarker = window.L.marker(dispatchAmbulanceCoords, { icon: ambIcon })
          .addTo(markersGroup)
          .bindPopup(popupText);
        
        // Auto-open dispatch popup as it moves
        ambMarker.openPopup();
      }
    }
  }, [isDispatching, dispatchRoute, dispatchAmbulanceCoords, dispatchEta, dispatchDistance]);


  // Adjust Leaflet sizes when fullscreen expands or shrinks
  useEffect(() => {
    if (dispatcherMapRef.current) {
      setTimeout(() => {
        dispatcherMapRef.current.invalidateSize();
      }, 150);
    }
    if (citizenMapRef.current) {
      setTimeout(() => {
        citizenMapRef.current.invalidateSize();
      }, 150);
    }
  }, [isFullscreenMap, viewMode, currentPortal]);

  return (
    <div className={`min-h-screen bg-[#0a0f1e] text-slate-100 flex flex-col font-sans transition-all duration-300 relative scanline select-none ${
      silentMode ? "border-4 border-slate-950 shadow-none bg-slate-950" :
      urgency === "Critical" ? "border-4 border-red-600/70 shadow-[inset_0_0_60px_rgba(220,38,38,0.25)]" :
      urgency === "Urgent" ? "border-4 border-amber-500/40" : "border-4 border-slate-900/10"
    }`}>

      {/* ==========================================
          🔥 SANDBOX PLATFORM TOGGLE HUD
          ========================================== */}
      <div className="flex bg-[#04060b] border-b border-slate-850 p-2 justify-between items-center px-4 font-mono text-[11px] z-50">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Shield className="w-3.5 h-3.5 text-red-500 animate-pulse" />
          <span className="font-bold tracking-wider">MEDILINK SYSTEM SANDBOX</span>
        </div>
        <div className="flex bg-[#0a0f1e] border border-slate-800 p-0.5 rounded-lg">
          <button
            onClick={() => {
              setCurrentPortal("citizen");
              playBeep(600, 0.08);
            }}
            className={`px-3 py-1 rounded font-bold transition-all cursor-pointer ${
              currentPortal === "citizen" 
                ? "bg-red-650 text-white shadow-md shadow-red-650/30" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            📱 Citizen View (User)
          </button>
          <button
            onClick={() => {
              setCurrentPortal("dispatcher");
              playBeep(600, 0.08);
            }}
            className={`px-3 py-1 rounded font-bold transition-all cursor-pointer ${
              currentPortal === "dispatcher" 
                ? "bg-slate-800 text-emerald-400 border border-slate-700" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            🛰️ Dispatcher View (Admin)
          </button>
        </div>
        <div className="text-[10px] text-slate-500 hidden md:block uppercase tracking-widest font-semibold">
          Nodes Linked: 100% OK
        </div>
      </div>

      {/* ==========================================
          MISSION-CRITICAL TOP NAVBAR
          ========================================== */}
      <header className="sticky top-0 z-40 bg-[#070b16]/95 border-b border-slate-800 backdrop-blur-md px-4 py-3 sm:px-6 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-red-600/10 border border-red-600/40 animate-pulse">
            <HeartPulse className="w-6 h-6 text-red-500 animate-pulse" />
            <Flame className="w-4 h-4 text-amber-500 absolute -bottom-1 -right-1" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-wider text-slate-100 flex items-center gap-2 m-0 p-0 text-left font-sans">
              MEDILINK <span className="text-xs text-red-500 px-1.5 py-0.5 rounded border border-red-600/40 bg-red-950/40 font-mono tracking-widest hidden sm:inline">LIVE</span>
            </h1>
            <p className="text-[10px] text-slate-400 tracking-widest text-left font-mono">SMART HEALTH RESOURCE LOCATOR</p>
          </div>
        </div>

        {/* Audio control, ticking clock, and active indicators */}
        <div className="flex items-center gap-3 sm:gap-4">
          
          {/* Ticking Clock HUD */}
          <div className="hidden md:flex items-center gap-2 bg-[#05070e] border border-slate-800 rounded-lg px-3 py-1.5 font-mono text-xs text-slate-300">
            <Clock className="w-3.5 h-3.5 text-red-500" />
            <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          </div>

          <button 
            onClick={() => {
              setAudioFeedback(!audioFeedback);
              playBeep(880, 0.1);
            }}
            className={`p-2 rounded-lg border transition-all cursor-pointer ${
              audioFeedback 
                ? "bg-slate-900 border-slate-800 text-emerald-400 hover:text-emerald-300" 
                : "bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-400"
            }`}
            title="Toggle Emergency alert audio sweeps"
          >
            {audioFeedback ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 border border-red-500/30">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
            </span>
            <span className="text-[11px] font-bold text-red-500 font-mono tracking-widest animate-pulse-live">🔴 LIVE</span>
          </div>

        </div>
      </header>

      {/* ==========================================
          CRITICAL EMERGENCY NOTIFICATION OVERLAYS
          ========================================== */}
      {urgency === "Critical" && !silentMode && (
        <div className="bg-red-950/95 border-b border-red-900 text-red-200 px-4 py-2.5 text-xs flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2 mx-auto sm:mx-0">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            <span className="font-mono text-left">
              <strong>CRITICAL PROTOCOL ACTIVE:</strong> Wards prioritize fast-tracking and trauma responses. Secure airway immediately.
            </span>
          </div>
          <button 
            onClick={() => handleUrgencyChange("Normal")}
            className="text-[10px] uppercase font-mono tracking-wider border border-red-600/30 px-2 py-0.5 rounded hover:bg-red-900/60 hidden sm:block cursor-pointer"
          >
            DEACTIVATE
          </button>
        </div>
      )}

      {/* ==========================================
          🚑 DISPATCH ARRIVAL BANNER
          ========================================== */}
      {arrivalBanner && !silentMode && (
        <div className="bg-emerald-950/90 border-b border-emerald-500 text-emerald-250 px-4 py-3.5 text-sm flex items-center justify-between animate-bounce shadow-xl z-40">
          <div className="flex items-center gap-2.5 mx-auto">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 animate-pulse" />
            <span className="font-bold font-sans tracking-wide">
              {arrivalBanner}
            </span>
          </div>
          <button 
            onClick={() => setArrivalBanner(null)}
            className="text-xs font-mono border border-emerald-500/30 px-2.5 py-1 rounded hover:bg-emerald-900/60 cursor-pointer uppercase tracking-wider font-bold"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* ==========================================
          🚨 DISPATCHER CRITICAL INCOMING ALERT PANEL
          ========================================== */}
      {dispatcherActiveAlert && currentPortal === "dispatcher" && (
        <div className="bg-red-950 border-b-2 border-red-500 text-slate-100 px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 animate-pulse shadow-xl z-50">
          <div className="flex items-center gap-3 text-left">
            <AlertCircle className="w-6 h-6 text-red-500 shrink-0 animate-ping" />
            <div>
              <span className="text-xs font-bold font-mono text-red-400 uppercase tracking-widest block">CRITICAL CITIZEN REPORT INCOMING</span>
              <p className="text-sm font-bold font-sans text-slate-150">
                {dispatcherActiveAlert.id}: **{dispatcherActiveAlert.type.toUpperCase()}** emergency signal filed! Details: <span className="text-slate-300 font-mono italic">"{dispatcherActiveAlert.description}"</span>
              </p>
            </div>
          </div>
          <button
            onClick={handleAlertResolution}
            className="w-full sm:w-auto bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-red-900/30 border border-red-400 flex items-center justify-center gap-2"
          >
            <Navigation className="w-4 h-4 animate-spin-slow" /> ACTIVATE RESCUE PROTOCOL
          </button>
        </div>
      )}

      {/* ==========================================
          PORTAL CONTENT LAYOUTS
          ========================================== */}
      
      {/* 1. CITIZEN PORTAL (USER CONSOLE) */}
      {currentPortal === "citizen" && (
        <main className="flex-1 max-w-[1200px] w-full mx-auto p-4 sm:p-6 flex flex-col gap-6 pb-28 text-left">
          
          {/* Header instructions block */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-red-650/5 rounded-full blur-[80px] -z-10"></div>
            <h2 className="text-lg font-bold font-sans tracking-wide text-slate-100 flex items-center gap-2">
              <Radio className="w-5 h-5 text-red-500 animate-pulse" /> CITIZEN LIVE RESCUE HUB
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              If you or someone nearby is in immediate danger, select one of the core tactical emergency keys below. 
              The system automatically secures your coordinates and logs detailed satellite routing to the Dispatcher hub.
            </p>
          </div>

          {!citizenIncident ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              
              {/* PRIMARY EMERGENCY BUTTONS BOARD (8 COLS) */}
              <div className="md:col-span-8 flex flex-col gap-6">
                
                <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
                  TACTICAL DEPARTMENTS - CLICK TO ENROLL
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* AMBULANCE BUTTON */}
                  <button
                    onClick={() => selectDepartmentTriage("Ambulance")}
                    className="aspect-square bg-gradient-to-br from-red-950/90 to-red-900/50 border border-red-500/40 hover:border-red-500 rounded-3xl p-6 flex flex-col items-center justify-center gap-4 text-center group cursor-pointer transition-all duration-300 hover:scale-103 hover:shadow-2xl hover:shadow-red-950/30"
                  >
                    <div className="w-16 h-16 rounded-full bg-red-600/10 border border-red-500/20 flex items-center justify-center text-4xl shadow-lg shadow-black/40 group-hover:scale-110 group-hover:bg-red-600/20 transition-all duration-300 animate-pulse">
                      🚑
                    </div>
                    <div>
                      <h4 className="font-bold text-sm tracking-wider text-slate-150 uppercase font-sans">AMBULANCE</h4>
                      <p className="text-[10px] text-red-400 font-mono mt-1 font-semibold uppercase tracking-wider">Medical & Trauma</p>
                    </div>
                  </button>

                  {/* FIRE DEPARTMENT */}
                  <button
                    onClick={() => selectDepartmentTriage("Fire")}
                    className="aspect-square bg-gradient-to-br from-amber-950/90 to-amber-900/50 border border-amber-500/40 hover:border-amber-500 rounded-3xl p-6 flex flex-col items-center justify-center gap-4 text-center group cursor-pointer transition-all duration-300 hover:scale-103 hover:shadow-2xl hover:shadow-amber-950/30"
                  >
                    <div className="w-16 h-16 rounded-full bg-amber-600/10 border border-amber-500/20 flex items-center justify-center text-4xl shadow-lg shadow-black/40 group-hover:scale-110 group-hover:bg-amber-600/20 transition-all duration-300 animate-pulse">
                      🔥
                    </div>
                    <div>
                      <h4 className="font-bold text-sm tracking-wider text-slate-150 uppercase font-sans">FIRE DEPT</h4>
                      <p className="text-[10px] text-amber-400 font-mono mt-1 font-semibold uppercase tracking-wider">Evacuation & Smoke</p>
                    </div>
                  </button>

                  {/* POLICE DEPARTMENT */}
                  <button
                    onClick={() => selectDepartmentTriage("Police")}
                    className="aspect-square bg-gradient-to-br from-blue-950/90 to-blue-900/50 border border-blue-500/40 hover:border-blue-500 rounded-3xl p-6 flex flex-col items-center justify-center gap-4 text-center group cursor-pointer transition-all duration-300 hover:scale-103 hover:shadow-2xl hover:shadow-blue-950/30"
                  >
                    <div className="w-16 h-16 rounded-full bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-4xl shadow-lg shadow-black/40 group-hover:scale-110 group-hover:bg-blue-600/20 transition-all duration-300 animate-pulse">
                      👮
                    </div>
                    <div>
                      <h4 className="font-bold text-sm tracking-wider text-slate-150 uppercase font-sans">POLICE DEP</h4>
                      <p className="text-[10px] text-blue-400 font-mono mt-1 font-semibold uppercase tracking-wider">Threats & Security</p>
                    </div>
                  </button>

                </div>

                {/* MANUAL INCIDENT SUBMITTER FORM */}
                <div className="bg-[#0b0e1b] border border-slate-800 rounded-3xl p-5 shadow-xl text-left relative overflow-hidden">
                  <span className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-widest mb-3">
                    MANUAL SITUATION DESCRIPTION OVERRIDE
                  </span>
                  
                  <textarea
                    value={manualDescription}
                    onChange={(e) => setManualDescription(e.target.value)}
                    className="w-full bg-[#04060b] border border-slate-800 rounded-2xl p-4 text-slate-200 text-xs focus:outline-none focus:border-red-500/40 font-mono min-h-[100px] mb-3 leading-relaxed placeholder:text-slate-600"
                    placeholder="Enter manual override description if your incident is highly specific (e.g. 'Structural collapse at north annex block 2', 'Gas valve leak in basement')..."
                  />

                  <div className="flex justify-between items-center gap-2 font-mono text-[10px] text-slate-500">
                    <span>* Signal will include synchronized GPS coordinates</span>
                    <button
                      onClick={() => {
                        if (!manualDescription.trim()) {
                          alert("Please specify situation before filing manual report.");
                          return;
                        }
                        selectDepartmentTriage("Ambulance"); // Open triage popup with the description loaded
                      }}
                      className="px-4 py-2 bg-slate-900 border border-slate-750 hover:bg-slate-800 text-slate-250 font-bold rounded-xl transition-all cursor-pointer"
                    >
                      LOG INCIDENT DESCRIPTION
                    </button>
                  </div>
                </div>

              </div>

              {/* QUICK DIRECT SPEED-DIALS (4 COLS) */}
              <div className="md:col-span-4 flex flex-col gap-5 bg-slate-900/40 border border-slate-800/80 p-5 rounded-3xl">
                <span className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-widest mb-2">
                  📻 Direct Satellite bypass Speed-dial
                </span>
                
                <div className="flex flex-col gap-2.5">
                  <button
                    onClick={() => triggerSpeedDial("Ambulance Service", "102")}
                    className="w-full py-2.5 rounded-2xl bg-red-655 hover:bg-red-500 text-white font-mono font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer shadow-red-950/20 animate-pulse-red"
                  >
                    🚑 Medical Bypass (102)
                  </button>

                  <button
                    onClick={() => triggerSpeedDial("Fire Dispatch Center", "101")}
                    className="w-full py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-mono font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer shadow-amber-950/20"
                  >
                    🔥 Fire Evacuation (101)
                  </button>

                  <button
                    onClick={() => triggerSpeedDial("Police Defense Control", "100")}
                    className="w-full py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer shadow-blue-950/20"
                  >
                    👮 Police Defense (100)
                  </button>

                  <button
                    onClick={() => triggerSpeedDial("National Health Center", "104")}
                    className="w-full py-2.5 rounded-2xl bg-[#090b16] hover:bg-[#0f142b] border border-slate-800 text-emerald-450 font-mono font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    ❤️ Medical Helpline (104)
                  </button>
                </div>

                <div className="border-t border-slate-850 pt-4 text-[10px] font-mono text-slate-450 leading-relaxed">
                  <strong>SYSTEM NOTE:</strong> Dialing bypass hotlines routes your secure distress profile directly to dispatchers. Keep air clear.
                </div>
              </div>

            </div>
          ) : (
            // ACTIVE DISTRESS SATELLITE TRACKER PANEL
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Telemetry Status Console (5 Cols) */}
              <div className="lg:col-span-5 flex flex-col gap-6 text-left">
                
                <div className="bg-[#0b0e1b] border border-slate-800 rounded-3xl p-5 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl"></div>
                  
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                    <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Telemetry Status
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      citizenIncident.status === 'Pending Dispatch' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' :
                      citizenIncident.status === 'En-Route' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 animate-pulse' :
                      'bg-emerald-500 border border-emerald-400 text-white'
                    }`}>
                      {citizenIncident.status}
                    </span>
                  </div>

                  <div className="flex flex-col gap-4 font-sans text-xs">
                    <div>
                      <span className="text-slate-450 font-mono text-[9px] uppercase tracking-wider block">REPORT CODE</span>
                      <strong className="text-sm font-bold text-slate-200 font-mono">{citizenIncident.id}</strong>
                    </div>

                    <div>
                      <span className="text-slate-450 font-mono text-[9px] uppercase tracking-wider block">INCIDENT TYPE</span>
                      <strong className="text-sm font-bold text-slate-150 flex items-center gap-1.5">
                        {citizenIncident.type === 'Ambulance' ? '🚑 AMBULANCE / MEDICAL' :
                         citizenIncident.type === 'Fire' ? '🔥 FIRE / EVACUATION' :
                         '👮 POLICE / SECURITY'}
                      </strong>
                    </div>

                    <div>
                      <span className="text-slate-450 font-mono text-[9px] uppercase tracking-wider block">INCIDENT DESCRIPTION</span>
                      <p className="text-slate-300 italic font-mono bg-[#04060b] border border-slate-850 p-2.5 rounded-xl mt-1 leading-relaxed">
                        "{citizenIncident.description}"
                      </p>
                    </div>

                    <div className="border-t border-slate-800/80 pt-3">
                      {citizenIncident.status === 'Pending Dispatch' ? (
                        <div className="flex items-center gap-2 bg-amber-500/5 border border-amber-500/20 p-3 rounded-xl">
                          <span className="relative flex h-2.5 w-2.5 shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                          </span>
                          <p className="text-[10px] text-amber-400 font-mono leading-normal uppercase tracking-wider font-semibold">
                            Awaiting Dispatcher Assignment. System backup ready.
                          </p>
                        </div>
                      ) : citizenIncident.status === 'En-Route' && dispatchAmbulance ? (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-2 bg-emerald-500/5 border border-emerald-500/20 p-3 rounded-xl">
                            <span className="relative flex h-2.5 w-2.5 shrink-0">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                            </span>
                            <p className="text-[10px] text-emerald-400 font-mono leading-normal uppercase tracking-wider font-semibold">
                              TACTICAL RESPONSE UNIT ACTIVE
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-3 bg-[#04060b] border border-slate-850 rounded-xl p-3 font-mono text-[11px] leading-relaxed">
                            <div>
                              <span className="text-slate-500 uppercase text-[9px] tracking-wider block">DISPATCHED UNIT</span>
                              <strong className="text-slate-200 text-xs font-bold">{dispatchAmbulance.id}</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 uppercase text-[9px] tracking-wider block">DRIVER NAME</span>
                              <strong className="text-slate-200 text-xs font-bold">{dispatchAmbulance.driver}</strong>
                            </div>
                            <div className="border-t border-slate-850 pt-2 mt-2">
                              <span className="text-slate-500 uppercase text-[9px] tracking-wider block">DYNAMIC ETA</span>
                              <strong className="text-emerald-400 text-sm font-bold">{dispatchEta} mins</strong>
                            </div>
                            <div className="border-t border-slate-850 pt-2 mt-2">
                              <span className="text-slate-500 uppercase text-[9px] tracking-wider block">DIST REMAINING</span>
                              <strong className="text-slate-200 text-sm font-bold">{dispatchDistance.toFixed(1)} km</strong>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 bg-emerald-600 border border-emerald-500 p-3.5 rounded-xl text-white shadow-lg">
                          <CheckCircle2 className="w-5 h-5 shrink-0" />
                          <p className="text-xs font-bold leading-normal uppercase tracking-wider">
                            RESPONDERS HAVE ARRIVED AT YOUR LOCATION
                          </p>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={handleResetCitizenState}
                      className="w-full mt-2 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-350 font-mono font-bold text-xs rounded-xl transition-all cursor-pointer uppercase tracking-wider"
                    >
                      RESET EMERGENCY CONSOLE
                    </button>

                  </div>
                </div>

              </div>

              {/* Satellite Dispatch Map (7 Cols) */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <span className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
                  🛰️ SATELLITE LIVE tracking GRID
                </span>

                <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[16/10]">
                  {/* Floating navigation telemetry card */}
                  {isDispatching && dispatchAmbulance && (
                    <div className="absolute top-4 left-4 z-[1000] bg-slate-950/95 border border-red-500/40 p-4 rounded-2xl shadow-2xl max-w-sm text-left backdrop-blur-md w-72 sm:w-80">
                      <div className="flex items-center gap-3 mb-2.5">
                        <span className="text-2xl animate-bounce">🚑</span>
                        <div>
                          <h4 className="text-[9px] font-mono font-bold text-red-500 uppercase tracking-widest">SATELLITE TELEMETRY LINK</h4>
                          <h3 className="text-xs sm:text-sm font-bold text-slate-100 font-sans">{dispatchAmbulance.id} ({dispatchAmbulance.driver})</h3>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3.5 my-3 border-t border-b border-slate-800/80 py-2.5 font-mono text-[11px]">
                        <div>
                          <span className="text-slate-400 uppercase tracking-wider block text-[8px]">ETA TO SCENE</span>
                          <span className="text-emerald-400 font-bold text-base">{dispatchEta} mins</span>
                        </div>
                        <div>
                          <span className="text-slate-400 uppercase tracking-wider block text-[8px]">DISTANCE REMAINING</span>
                          <span className="text-slate-150 font-bold text-base">{dispatchDistance.toFixed(1)} km</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 animate-pulse-live uppercase tracking-wider font-semibold">
                          En-route: Responding in emergency mode
                        </span>
                      </div>
                    </div>
                  )}

                  <div 
                    id="citizen-map" 
                    className="w-full h-full rounded-3xl border border-slate-800 shadow-2xl overflow-hidden"
                  ></div>
                </div>
              </div>

            </div>
          )}

        </main>
      )}

      {/* 2. DISPATCHER PORTAL (ADMIN DASHBOARD) */}
      {currentPortal === "dispatcher" && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 sm:p-6 flex flex-col gap-6 pb-28">

          {/* ==========================================
              SEARCH, SELECT, URGENCY config panel
              ========================================== */}
          <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden text-left">
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-650/5 rounded-full blur-[100px] -z-10"></div>
            
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-end">
              
              {/* URGENCY SWITCHER */}
              <div className="xl:col-span-3">
                <label className="block text-xs font-semibold text-slate-400 mb-2 font-mono uppercase tracking-wider">
                  Urgency Level Protocol
                </label>
                <div className="grid grid-cols-3 gap-2 bg-[#06080e] p-1 rounded-xl border border-slate-850">
                  <button
                    onClick={() => handleUrgencyChange("Normal")}
                    className={`py-2 px-1 text-xs font-bold rounded-lg font-mono transition-all cursor-pointer ${
                      urgency === "Normal" 
                        ? "bg-slate-800 text-emerald-400 border border-emerald-500/20 shadow-md shadow-emerald-500/5" 
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    🟢 Normal
                  </button>
                  <button
                    onClick={() => handleUrgencyChange("Urgent")}
                    className={`py-2 px-1 text-xs font-bold rounded-lg font-mono transition-all cursor-pointer ${
                      urgency === "Urgent" 
                        ? "bg-amber-600 text-white shadow-md shadow-amber-600/10" 
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    🟡 Urgent
                  </button>
                  <button
                    onClick={() => handleUrgencyChange("Critical")}
                    className={`py-2 px-1 text-xs font-bold rounded-lg font-mono transition-all animate-pulse-red cursor-pointer ${
                      urgency === "Critical" 
                        ? "bg-red-600 text-white shadow-lg shadow-red-600/20" 
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    🔴 Critical
                  </button>
                </div>
              </div>

              {/* EMERGENCY TYPE DROPDOWN */}
              <div className="xl:col-span-3">
                <label className="block text-xs font-semibold text-slate-400 mb-2 font-mono uppercase tracking-wider">
                  Emergency Type Resource
                </label>
                <select
                  value={emergencyType}
                  onChange={(e) => {
                    setEmergencyType(e.target.value);
                    playBeep(450, 0.08);
                  }}
                  className="w-full bg-[#06080e] border border-slate-800 rounded-xl px-3 py-2 text-slate-205 text-sm focus:outline-none focus:border-red-500/40 transition-all cursor-pointer font-medium"
                >
                  <option value="All">All Resources / Hospitals</option>
                  <option value="Ambulance">🚑 Ambulance Service</option>
                  <option value="ICU">🏥 ICU Beds</option>
                  <option value="Blood Bank">🩸 Blood Bank</option>
                  <option value="Emergency Care">🔥 Emergency Care Unit</option>
                  <option value="Specialist Doctor">🧑‍⚕️ Specialist Doctor</option>
                  <option value="Pharmacy">💊 24/7 Pharmacy</option>
                </select>
              </div>

              {/* GEOLOCATION AUTO-FIELD & REDETECT */}
              <div className="xl:col-span-3">
                <label className="block text-xs font-semibold text-slate-400 mb-2 font-mono uppercase tracking-wider flex items-center justify-between">
                  Location Center
                  <span className={`text-[10px] lowercase font-normal ${
                    locationStatus === 'success' ? 'text-emerald-400' :
                    locationStatus === 'fallback' ? 'text-amber-400' : 'text-slate-500'
                  }`}>
                    ({locationStatus})
                  </span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 text-slate-400">
                    <MapPin className="w-4 h-4 text-red-500" />
                  </div>
                  <input
                    type="text"
                    readOnly
                    value={userCoords ? `${userCoords[0].toFixed(4)}, ${userCoords[1].toFixed(4)}` : "Syncing Geolocation..."}
                    className="w-full bg-[#06080e] border border-slate-800 rounded-xl pl-9 pr-24 py-2 text-slate-300 text-sm focus:outline-none focus:border-red-500/40 font-medium font-mono"
                  />
                  <button
                    onClick={detectLocation}
                    className="absolute right-2 px-2.5 py-1 text-[10px] font-mono font-bold bg-slate-800 border border-slate-700 hover:bg-slate-700 rounded-lg text-slate-200 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Locate className="w-3 h-3 text-emerald-400" /> Re-detect
                  </button>
                </div>
              </div>

              {/* KEYWORD SEARCH BAR */}
              <div className="xl:col-span-3">
                <label className="block text-xs font-semibold text-slate-400 mb-2 font-mono uppercase tracking-wider">
                  Keyword Hospital Search
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 text-slate-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#06080e] border border-slate-800 rounded-xl pl-9 pr-8 py-2 text-slate-200 text-sm focus:outline-none focus:border-red-500/40 font-medium"
                    placeholder="e.g. Pediatric, trauma, blood bank..."
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => {
                        setSearchQuery("");
                        playBeep(350, 0.08);
                      }} 
                      className="absolute right-3 text-slate-500 hover:text-slate-350"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

            </div>
          </section>

          {/* ==========================================
              GRID SYSTEM: LEFT PANEL (40%) vs RIGHT PANEL (60%)
              ========================================== */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* ==========================================
                LEFT COLUMN (40% WIDTH ON DESKTOP)
                Search list, dynamic filters, Ambulance Donut & dispatch
                ========================================== */}
            <div className="col-span-1 lg:col-span-5 flex flex-col gap-6">
              
              {/* LIVE AMBULANCE AVAILABILITY PANEL */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 shadow-xl text-left relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-red-650/5 rounded-full blur-xl"></div>
                
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                  <h3 className="text-sm font-bold font-mono text-slate-100 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-red-500 animate-pulse" /> Live Ambulance Registry
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                    <Radio className="w-3 h-3 text-red-500 animate-pulse" /> Auto-sync: 30s
                  </span>
                </div>

                {/* Pie Donut Chart and legend */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center mb-4 bg-[#070b15]/60 border border-slate-850 p-3 rounded-2xl">
                  
                  <div className="sm:col-span-6 h-28 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                      <PieChart>
                        <Pie
                          data={getAmbulanceStats()}
                          cx="50%"
                          cy="50%"
                          innerRadius={28}
                          outerRadius={45}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {getAmbulanceStats().map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '8px' }}
                          itemStyle={{ color: '#f1f5f9', fontSize: '10px', fontFamily: 'monospace' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="sm:col-span-6 flex flex-col gap-2 font-mono text-[10px]">
                    <span className="text-slate-400 uppercase tracking-widest text-[9px] mb-1 font-bold">STATUS OVERVIEW</span>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Available
                      </span>
                      <span className="font-bold text-slate-350">{getAmbulanceStats()[0].value} units</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-red-400">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span> On Call
                      </span>
                      <span className="font-bold text-slate-350">{getAmbulanceStats()[1].value} units</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-amber-400">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span> Returning
                      </span>
                      <span className="font-bold text-slate-350">{getAmbulanceStats()[2].value} units</span>
                    </div>
                  </div>

                </div>

                {/* List of Ambulances */}
                <div className="flex flex-col gap-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {ambulances.map((amb) => (
                    <div 
                      key={amb.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#06080e] border border-slate-850 hover:border-slate-800 transition-all font-mono text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">🚑</span>
                        <div>
                          <div className="font-bold text-slate-100 flex items-center gap-1.5">
                            {amb.id}
                            <span className="text-[10px] text-slate-500 font-normal">({amb.driver})</span>
                          </div>
                          <div className="text-[10px] text-slate-450 mt-0.5">
                            Dist: {amb.distance} km | ETA: {amb.eta} mins
                          </div>
                        </div>
                      </div>

                      <div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                          amb.status === 'Available' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                          amb.status === 'On Call' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                          'bg-amber-500/10 border-amber-500/20 text-amber-400'
                        }`}>
                          {amb.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Dispatch Action */}
                <button
                  onClick={() => triggerAmbulanceDispatch()}
                  disabled={isDispatching}
                  className={`w-full mt-4 py-2.5 rounded-xl font-mono font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                    isDispatching 
                      ? "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed" 
                      : "bg-red-655 hover:bg-red-500 text-white shadow-red-950/20 animate-pulse-red"
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5 animate-spin-slow" /> 
                  {isDispatching ? "AMBULANCE EN-ROUTE..." : "DISPATCH NEAREST UNIT"}
                </button>

              </div>

              {/* ACTIVE SERVICE CAPABILITIES chips */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 shadow-xl text-left">
                <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-red-550" /> Medical Capabilities
                  </span>
                  {selectedFilters.length > 0 && (
                    <button 
                      onClick={() => {
                        setSelectedFilters([]);
                        playBeep(350, 0.1);
                      }} 
                      className="text-[10px] text-red-400 hover:text-red-300 underline font-mono cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 py-1">
                  {["ICU Available", "Blood Bank", "24/7 Emergency", "Ambulance", "Pediatric", "Trauma Center"].map((tag) => {
                    const active = selectedFilters.includes(tag);
                    return (
                      <button
                        key={tag}
                        onClick={() => {
                          playBeep(600, 0.06);
                          if (active) {
                            setSelectedFilters(prev => prev.filter(t => t !== tag));
                          } else {
                            setSelectedFilters(prev => [...prev, tag]);
                          }
                        }}
                        className={`text-xs px-2.5 py-1.5 rounded-xl border font-mono font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                          active 
                            ? "bg-red-500/10 border-red-505 text-red-300 shadow-md shadow-red-500/5" 
                            : "bg-[#0c0f1b] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-750"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-red-400' : 'bg-slate-600'}`}></span>
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* LIVE FEED CONSOLE */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 shadow-xl text-left hidden lg:block">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Active Satellite Grid Logs
                </h4>
                <div className="flex flex-col gap-2 font-mono text-[10px] text-slate-455 max-h-[120px] overflow-y-auto pr-1">
                  {liveLogs.map((log, idx) => (
                    <div key={idx} className="border-l border-slate-800 pl-2 leading-relaxed">
                      {log}
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* ==========================================
                RIGHT COLUMN (60% WIDTH ON DESKTOP)
                Leaflet Map (Leaflet Viewports) & Hospital List cards
                ========================================== */}
            <div className="col-span-1 lg:col-span-7 flex flex-col gap-6">
              
              {/* VIEW TOGGLE CONTROLS AND LIST INDICATOR */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-sm font-semibold text-slate-355 font-mono text-left">
                  Emergency grid shows <span className="text-red-500 font-bold">{filteredFacilities.length}</span> active clinics
                </span>
                
                <div className="flex bg-[#06080e] border border-slate-850 p-1 rounded-xl">
                  <button
                    onClick={() => {
                      setViewMode("map");
                      playBeep(450, 0.05);
                    }}
                    className={`flex items-center gap-1.5 text-xs font-mono font-bold px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                      viewMode === "map" ? "bg-slate-800 text-emerald-400 border border-slate-700" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Map View
                  </button>
                  <button
                    onClick={() => {
                      setViewMode("list");
                      playBeep(450, 0.05);
                    }}
                    className={`flex items-center gap-1.5 text-xs font-mono font-bold px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                      viewMode === "list" ? "bg-slate-800 text-emerald-400 border border-slate-700" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    List View
                  </button>
                </div>
              </div>

              {/* INTERACTIVE LEAFLET MAP ELEMENT */}
              <div className={`relative transition-all duration-300 ${
                isFullscreenMap 
                  ? "fixed inset-0 z-50 p-4 bg-[#0a0f1e]/98 flex flex-col gap-4" 
                  : "w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[16/10]"
              } ${viewMode === 'map' ? 'block' : 'hidden lg:block'}`}>
                
                {/* Overlay controls */}
                <div className="absolute top-3 right-3 z-[1000] flex gap-2">
                  <button
                    onClick={() => {
                      setIsFullscreenMap(!isFullscreenMap);
                      playBeep(500, 0.1);
                    }}
                    className="p-2.5 rounded-xl border bg-slate-900/90 border-slate-855 text-slate-200 hover:text-white backdrop-blur-md shadow-xl transition-all cursor-pointer flex items-center gap-1.5 font-mono text-xs"
                  >
                    {isFullscreenMap ? (
                      <>
                        <Shrink className="w-4 h-4 text-emerald-400" /> Collapse Map
                      </>
                    ) : (
                      <>
                        <Expand className="w-4 h-4 text-red-500" /> Fullscreen Map
                      </>
                    )}
                  </button>
                </div>

                {/* HUD statistics card overlay on Map (Google Maps floating style) */}
                {!isDispatching && nearestHospital && (
                  <div className="absolute bottom-4 left-4 z-[1000] bg-slate-955/90 border border-slate-800 p-3 sm:p-4 rounded-2xl shadow-2xl max-w-xs text-left backdrop-blur-md hidden sm:block">
                    <span className="block text-[9px] font-mono text-emerald-400 uppercase tracking-widest font-bold mb-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Optimal Routing Identified
                    </span>
                    <h4 className="text-xs font-bold text-slate-100 font-sans tracking-wide leading-snug">
                      {nearestHospital.name}
                    </h4>
                    <p className="text-[10px] font-mono text-slate-450 mt-1">
                      ETA: {Math.ceil(nearestHospital.distance * 2.2 + 2)} min | Distance: {nearestHospital.distance} km
                    </p>
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-850">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${nearestHospital.lat},${nearestHospital.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-mono font-bold text-red-400 hover:underline flex items-center gap-1"
                      >
                        Bypass google maps directions <ArrowRight className="w-3 h-3 text-red-450 animate-pulse" />
                      </a>
                    </div>
                  </div>
                )}

                {/* 🚑 ACTIVEROUTE GOOGLE-MAPS FLOATING POPUP OVERLAY */}
                {isDispatching && dispatchAmbulance && (
                  <div className="absolute bottom-4 left-4 z-[1000] bg-slate-955/95 border border-red-500/40 p-4 rounded-2xl shadow-2xl max-w-sm text-left backdrop-blur-md w-72 sm:w-80 transition-all duration-300">
                    <div className="flex items-center gap-3 mb-2.5">
                      <div className="w-9 h-9 rounded-full bg-red-600/10 border border-red-500/20 flex items-center justify-center animate-bounce">
                        <span className="text-xl">🚑</span>
                      </div>
                      <div>
                        <h4 className="text-[9px] font-mono font-bold text-red-505 uppercase tracking-widest">SATELLITE LIVE TRACKING</h4>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-100 font-sans">{dispatchAmbulance.id} ({dispatchAmbulance.driver})</h3>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3.5 my-3 border-t border-b border-slate-800/80 py-2.5 font-mono text-[11px]">
                      <div>
                        <span className="text-slate-400 uppercase tracking-wider block text-[8px]">ETA TO USER</span>
                        <span className="text-emerald-400 font-bold text-base">{dispatchEta} mins</span>
                      </div>
                      <div>
                        <span className="text-slate-400 uppercase tracking-wider block text-[8px]">DIST REMAINING</span>
                        <span className="text-slate-100 font-bold text-base">{dispatchDistance.toFixed(1)} km</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 animate-pulse-live uppercase tracking-wider font-semibold">
                        En-route: Responding in emergency
                      </span>
                    </div>
                  </div>
                )}

                {/* Leaflet map container mount */}
                <div 
                  id="dispatcher-map" 
                  className="w-full h-full rounded-3xl border border-slate-800 shadow-2xl overflow-hidden"
                ></div>
              </div>

              {/* MOCK CLINIC LIST CARDS CONTAINER */}
              <div className={`flex flex-col gap-4 ${viewMode === 'list' ? 'block' : 'block lg:hidden'}`}>
                {filteredFacilities.length === 0 ? (
                  <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3">
                    <ShieldAlert className="w-12 h-12 text-slate-500 animate-bounce" />
                    <h3 className="text-base font-bold text-slate-350 font-mono">No Matching Medical Stations</h3>
                    <p className="text-xs text-slate-500 max-w-sm">
                      Modify active filters or clear tags to view localized clinical hubs.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setEmergencyType("All");
                        setSelectedFilters([]);
                        playBeep(440, 0.1);
                      }}
                      className="mt-2 text-xs bg-red-600/10 hover:bg-red-600/25 border border-red-500/30 text-red-450 px-4 py-2 rounded-xl transition-all font-semibold font-mono cursor-pointer"
                    >
                      RESET CAPABILITIES
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredFacilities.map((f) => {
                      const isSelected = selectedFacility?.id === f.id;
                      const isNearest = nearestHospital?.id === f.id;

                      return (
                        <article
                          key={f.id}
                          onClick={() => {
                            setSelectedFacility(f);
                            playBeep(480, 0.05);
                            if (dispatcherMapRef.current) {
                              dispatcherMapRef.current.setView([f.lat, f.lng], 15);
                            }
                          }}
                          className={`relative bg-slate-900/60 border rounded-2xl p-4 sm:p-5 transition-all duration-300 hover:shadow-xl hover:translate-y-[-2px] cursor-pointer text-left ${
                            isSelected 
                              ? "border-red-500 bg-[#0e1324]/80 ring-1 ring-red-500/20" 
                              : "border-slate-800/80 hover:border-slate-700/85"
                          } ${!f.openNow ? 'opacity-85' : ''}`}
                        >
                          {/* Highlights indicators */}
                          {isNearest && (
                            <span className="absolute top-3 right-3 text-[9px] font-mono font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 animate-pulse">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Closest
                            </span>
                          )}

                          <div className="flex items-start gap-2.5 mb-2.5">
                            <span className="text-xl sm:text-2xl mt-0.5">{f.emoji}</span>
                            <div>
                              <h3 className="text-sm sm:text-base font-bold text-slate-100 font-sans leading-tight">
                                {f.name}
                              </h3>
                              <p className="text-[10px] text-slate-400 mt-1 font-mono tracking-wide flex items-center gap-1 leading-none">
                                <MapPin className="w-3 h-3 text-red-500" /> {f.address}
                              </p>
                            </div>
                          </div>

                          {/* Fast HUD details */}
                          <div className="grid grid-cols-3 gap-2 bg-[#070b15] border border-slate-950 rounded-xl p-2.5 my-3.5 font-mono text-[10px]">
                            <div className="text-center border-r border-slate-800">
                              <span className="block text-slate-400 uppercase text-[8px] tracking-wider mb-0.5">DISTANCE</span>
                              <span className="font-bold text-slate-100">{f.distance} km</span>
                            </div>
                            <div className="text-center border-r border-slate-800">
                              <span className="block text-slate-400 uppercase text-[8px] tracking-wider mb-0.5">WAIT TIME</span>
                              <span className={`font-bold ${
                                f.waitTime <= 5 ? 'text-emerald-400' :
                                f.waitTime <= 15 ? 'text-amber-400' : 'text-red-400'
                              }`}>
                                {f.waitTime} mins
                              </span>
                            </div>
                            <div className="text-center">
                              <span className="block text-slate-400 uppercase text-[8px] tracking-wider mb-0.5">RATING</span>
                              <span className="font-bold text-slate-100 flex items-center justify-center gap-0.5">
                                <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> {f.rating}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-350 leading-relaxed font-sans mb-4 pr-1">
                            {f.details}
                          </p>

                          <div className="flex flex-wrap gap-1 mb-4">
                            {f.services.map((s, idx) => (
                              <span
                                key={idx}
                                className="text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded bg-slate-950 border border-slate-850 text-slate-400"
                              >
                                {s}
                              </span>
                            ))}
                          </div>

                          {/* Open Closed pills */}
                          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 mt-1">
                            {f.openNow ? (
                              <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Open 24/7
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono font-bold text-red-500 uppercase tracking-widest flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Restricted Hours
                              </span>
                            )}

                            <div className="flex items-center gap-2">
                              <a
                                href={f.phone}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  triggerSpeedDial(f.name, f.phone);
                                }}
                                className="text-[10px] font-mono font-bold text-slate-300 hover:text-slate-100 border border-slate-805 bg-slate-955 hover:bg-slate-900 px-3 py-1.5 rounded-lg transition-all"
                              >
                                CALL
                              </a>
                              <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-[10px] font-mono font-bold bg-red-650 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg transition-all flex items-center gap-1"
                              >
                                🧭 NAVIGATE
                              </a>
                            </div>
                          </div>

                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

          </section>

        </main>
      )}

      {/* ==========================================
          🆘 PERSISTENT DIRECT SPEED-DIAL HOTLINE BAR
          ========================================== */}
      <footer className="fixed bottom-0 left-0 right-0 bg-[#070b16]/98 border-t-2 border-red-650 backdrop-blur-md px-4 py-3.5 z-45 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 select-none">
        
        <div className="flex items-center gap-3 text-left">
          <div className="w-9 h-9 rounded-full bg-red-655/10 flex items-center justify-center border border-red-500/20 animate-pulse hidden sm:flex">
            <Shield className="w-4 h-4 text-red-500" />
          </div>
          <div>
            <h4 className="text-xs font-mono font-bold text-slate-200 tracking-wider leading-none">ONE-TAP EMERGENCY BYPASS SPEED-DIAL</h4>
            <p className="text-[9px] text-slate-500 tracking-widest font-mono mt-1">DIRECT TELEPHONY CONNECTIVITY GRID</p>
          </div>
        </div>

        {/* Action hotline selectors */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full md:w-auto">
          
          <button
            onClick={() => triggerSpeedDial("Emergency Medical Dispatch", "102")}
            className="flex items-center justify-center gap-2 text-xs font-mono font-bold bg-red-650 hover:bg-red-500 border border-red-500/40 text-white px-3.5 py-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-red-950/20 animate-pulse-red"
          >
            <span className="text-base">🚑</span>
            AMBULANCE (102)
          </button>

          <button
            onClick={() => triggerSpeedDial("Emergency Fire Dispatch", "101")}
            className="flex items-center justify-center gap-2 text-xs font-mono font-bold bg-amber-600 hover:bg-amber-500 border border-amber-500/20 text-white px-3.5 py-2.5 rounded-xl transition-all cursor-pointer"
          >
            <span className="text-base">🔥</span>
            FIRE CONTROL (101)
          </button>

          <button
            onClick={() => triggerSpeedDial("National Police Dispatch", "100")}
            className="flex items-center justify-center gap-2 text-xs font-mono font-bold bg-blue-650 hover:bg-blue-500 border border-blue-500/20 text-white px-3.5 py-2.5 rounded-xl transition-all cursor-pointer"
          >
            <span className="text-base">👮</span>
            POLICE DEP (100)
          </button>

          <button
            onClick={() => triggerSpeedDial("National Health Helpline", "104")}
            className="flex items-center justify-center gap-2 text-xs font-mono font-bold bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-450 px-3.5 py-2.5 rounded-xl transition-all cursor-pointer"
          >
            <span className="text-base">❤️</span>
            HEALTH LINE (104)
          </button>

        </div>

      </footer>

      {/* ==========================================
          💬 TACTICAL SAT-LINK TRIAGE & CHAT DIALOGUE MODAL
          ========================================== */}
      {triageStep && (
        <div className="fixed inset-0 z-[2000] bg-slate-950/95 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-[#080d1a] border border-slate-800 rounded-3xl p-5 sm:p-7 max-w-2xl w-full text-left relative overflow-hidden shadow-2xl flex flex-col md:flex-row gap-5 max-h-[90vh] overflow-y-auto">
            <div className="absolute top-0 right-0 w-48 h-48 bg-red-650/5 rounded-full blur-[80px] -z-10"></div>
            
            {/* Left side: Chat & Details (50% Width) */}
            <div className="flex-1 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-red-500 animate-pulse" />
                  <h3 className="font-bold text-sm font-mono tracking-wider text-slate-150 uppercase">
                    Sat-Link Chat: {triageStep}
                  </h3>
                </div>
                {triageStep === "Police" && (
                  <button
                    onClick={() => {
                      setSilentMode(!silentMode);
                      playBeep(450, 0.05);
                    }}
                    className={`px-2.5 py-1 text-[9px] font-mono font-bold rounded-lg border uppercase tracking-wider transition-all cursor-pointer ${
                      silentMode 
                        ? "bg-slate-950 border-red-500 text-red-400" 
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    {silentMode ? "🤫 Silent ON" : "🔊 Silent Mode"}
                  </button>
                )}
              </div>

              {/* Chat history */}
              <div className="bg-[#04060b] border border-slate-850 rounded-2xl p-3 h-52 overflow-y-auto flex flex-col gap-2.5 font-mono text-[10.5px]">
                {chatMessages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex flex-col max-w-[85%] ${
                      msg.sender === 'user' ? 'ml-auto text-right' :
                      msg.sender === 'system' ? 'mx-auto text-slate-500 text-center italic text-[9.5px]' :
                      'mr-auto text-left'
                    }`}
                  >
                    <span className="text-[8px] text-slate-500 uppercase tracking-widest font-bold mb-0.5">
                      {msg.sender === 'user' ? 'Citizen' : msg.sender === 'system' ? 'System' : 'Dispatch Net'}
                    </span>
                    <div className={`p-2.5 rounded-2xl border leading-relaxed ${
                      msg.sender === 'user' ? 'bg-red-500/10 border-red-500/20 text-slate-205' :
                      msg.sender === 'system' ? 'bg-slate-950 border-slate-900 text-slate-500' :
                      'bg-slate-900 border-slate-800 text-emerald-450'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                  className="flex-1 bg-[#04060b] border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500/40 text-slate-200"
                  placeholder="Report physical details, location, status..."
                />
                <button
                  onClick={handleSendChatMessage}
                  className="p-2 bg-red-655 hover:bg-red-500 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right side: Instructions & Checklists (50% Width) */}
            <div className="flex-1 flex flex-col gap-4 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-4">
              <span className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-widest border-b border-slate-850 pb-2">
                CRITICAL TRIAGE CHECKLIST
              </span>

              <div className="flex flex-col gap-3 font-mono text-[10.5px]">
                
                {/* Department-specific Checklist & guides */}
                {triageStep === "Ambulance" && (
                  <>
                    <div className="bg-red-950/20 border border-red-900/30 p-3 rounded-2xl leading-relaxed text-slate-350">
                      <strong className="text-red-400 block mb-1">❤️ EMERGENCY MEDICAL TRIAGE GUIDE:</strong>
                      Check breathing and consciousness. Apply firm pressure to visible bleeding. Do not give fluids to unconscious victims.
                    </div>

                    <div className="flex items-center gap-3 bg-[#04060b] border border-slate-850 p-3 rounded-2xl relative overflow-hidden">
                      <div className="w-7 h-7 rounded-full border border-red-500/40 flex items-center justify-center animate-ping absolute left-3"></div>
                      <div className="w-7 h-7 rounded-full bg-red-600/10 border border-red-500/30 flex items-center justify-center text-sm font-bold text-red-500 z-10 animate-pulse">
                        ❤️
                      </div>
                      <div className="z-10 leading-normal">
                        <span className="text-[9px] text-slate-400 uppercase block tracking-wider font-bold">CPR METRONOME RESPONSE</span>
                        <span className="text-[10px] text-red-400 animate-pulse font-semibold">Pulse comps at 100 BPM rhythm standard</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 py-1">
                      <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={triageChecklist.item1}
                          onChange={(e) => setTriageChecklist(prev => ({ ...prev, item1: e.target.checked }))}
                          className="rounded border-slate-800 text-red-600 focus:ring-red-500 bg-[#04060b]"
                        />
                        <span>Is victim conscious?</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={triageChecklist.item2}
                          onChange={(e) => setTriageChecklist(prev => ({ ...prev, item2: e.target.checked }))}
                          className="rounded border-slate-800 text-red-600 focus:ring-red-500 bg-[#04060b]"
                        />
                        <span>Is severe bleeding occurring?</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={triageChecklist.item3}
                          onChange={(e) => setTriageChecklist(prev => ({ ...prev, item3: e.target.checked }))}
                          className="rounded border-slate-800 text-red-600 focus:ring-red-500 bg-[#04060b]"
                        />
                        <span>CPR protocol initiated?</span>
                      </label>
                    </div>
                  </>
                )}

                {triageStep === "Fire" && (
                  <>
                    <div className="bg-amber-950/20 border border-amber-900/30 p-3 rounded-2xl leading-relaxed text-slate-350">
                      <strong className="text-amber-400 block mb-1">🔥 SMOKE & FIRE EVACUATION PROTOCOL:</strong>
                      Stay low to the ground to avoid inhaling dense toxic smoke. Feel closed doors with back of hand before opening. Evacuate immediately.
                    </div>

                    <div className="bg-[#04060b] border border-slate-850 p-3 rounded-2xl leading-normal text-slate-300">
                      <strong className="text-amber-400 block text-[9.5px] uppercase tracking-wider mb-1">🧯 P.A.S.S. EXTINGUISHER TECHNIQUE:</strong>
                      1. **P**ull pin | 2. **A**im at base of fire | 3. **S**queeze trigger | 4. **S**weep side-to-side.
                    </div>

                    <div className="flex flex-col gap-2 py-1">
                      <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={triageChecklist.item1}
                          onChange={(e) => setTriageChecklist(prev => ({ ...prev, item1: e.target.checked }))}
                          className="rounded border-slate-800 text-amber-600 focus:ring-amber-500 bg-[#04060b]"
                        />
                        <span>Are there active open flames?</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={triageChecklist.item2}
                          onChange={(e) => setTriageChecklist(prev => ({ ...prev, item2: e.target.checked }))}
                          className="rounded border-slate-800 text-amber-600 focus:ring-amber-500 bg-[#04060b]"
                        />
                        <span>Has smoke fill initiated?</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={triageChecklist.item3}
                          onChange={(e) => setTriageChecklist(prev => ({ ...prev, item3: e.target.checked }))}
                          className="rounded border-slate-800 text-amber-600 focus:ring-amber-500 bg-[#04060b]"
                        />
                        <span>All occupants evacuated?</span>
                      </label>
                    </div>
                  </>
                )}

                {triageStep === "Police" && (
                  <>
                    <div className="bg-blue-950/20 border border-blue-900/30 p-3 rounded-2xl leading-relaxed text-slate-350">
                      <strong className="text-blue-400 block mb-1">👮 SECURITY DEFENSE TACTICS:</strong>
                      If under immediate threat, find barricaded lockable room. Turn off lights, remain silent, and activate covert silent mode.
                    </div>

                    <div className="flex flex-col gap-2 py-1">
                      <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={triageChecklist.item1}
                          onChange={(e) => setTriageChecklist(prev => ({ ...prev, item1: e.target.checked }))}
                          className="rounded border-slate-800 text-blue-650 focus:ring-blue-500 bg-[#04060b]"
                        />
                        <span>Is there an active intruder/threat?</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={triageChecklist.item2}
                          onChange={(e) => setTriageChecklist(prev => ({ ...prev, item2: e.target.checked }))}
                          className="rounded border-slate-800 text-blue-650 focus:ring-blue-500 bg-[#04060b]"
                        />
                        <span>Are you in a barricaded secure area?</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={triageChecklist.item3}
                          onChange={(e) => setTriageChecklist(prev => ({ ...prev, item3: e.target.checked }))}
                          className="rounded border-slate-800 text-blue-650 focus:ring-blue-500 bg-[#04060b]"
                        />
                        <span>Is silent mode active?</span>
                      </label>
                    </div>
                  </>
                )}

              </div>

              {/* Transmitter Action block */}
              <div className="mt-auto flex gap-2">
                <button
                  onClick={() => {
                    setTriageStep(null);
                    setSilentMode(false);
                    playBeep(300, 0.1);
                  }}
                  className="flex-1 py-3 bg-slate-900 hover:bg-slate-850 text-slate-350 font-mono font-bold text-xs rounded-2xl transition-all cursor-pointer text-center uppercase tracking-wider border border-slate-800"
                >
                  CANCEL
                </button>
                
                <button
                  onClick={transmitIncidentSignal}
                  className="flex-1.5 py-3 bg-red-655 hover:bg-red-500 text-white font-mono font-bold text-xs rounded-2xl transition-all cursor-pointer text-center uppercase tracking-widest border border-red-500 shadow-lg shadow-red-950/20 animate-pulse-red"
                >
                  🛰️ TRANSMIT SIGNAL
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ==========================================
          SIMULATED TELEPHONY CALLING MODAL
          ========================================== */}
      {activeCall && (
        <div className="fixed inset-0 z-[2000] bg-slate-955/90 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#080d1a] border border-red-500 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/5 rounded-full blur-2xl"></div>
            
            <div className="w-16 h-16 rounded-full bg-red-600/10 flex items-center justify-center border border-red-500/30 mx-auto mb-4 animate-ping">
              <Phone className="w-8 h-8 text-red-500" />
            </div>

            <span className="text-[10px] font-mono tracking-widest text-red-400 block uppercase">
              ENCRYPTED SAT-LINK CONNECTION ESTABLISHED
            </span>

            <h3 className="text-lg font-bold text-slate-100 mt-2 mb-1">{activeCall.label}</h3>
            <p className="text-xl font-bold font-mono text-slate-400 tracking-wider">DIALING: {activeCall.number}</p>
            
            {activeCall.countdown > 0 ? (
              <div className="my-6">
                <div className="w-12 h-12 rounded-full border-4 border-red-500 border-t-transparent animate-spin mx-auto mb-3"></div>
                <p className="text-xs font-mono text-slate-455">
                  Connecting to localized dispatcher base in <strong className="text-red-400">{activeCall.countdown}s</strong>...
                </p>
              </div>
            ) : (
              <div className="my-6 py-2">
                <span className="text-xs font-mono font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 px-3.5 py-1.5 rounded-full uppercase tracking-wider animate-pulse inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Connected & Streaming GPS location data
                </span>
                <p className="text-xs text-slate-455 font-sans mt-3">
                  Telephony bridge active. Line is open. Airway & bleeding instructions standard relay.
                </p>
              </div>
            )}

            <button
              onClick={() => {
                clearInterval(callTimer);
                setActiveCall(null);
                playBeep(300, 0.2);
              }}
              className="w-full text-xs font-mono font-bold bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-350 py-3 rounded-2xl transition-all cursor-pointer uppercase tracking-wider"
            >
              TERMINATE CALL
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
