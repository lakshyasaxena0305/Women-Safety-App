/**
 * AppContext.tsx
 * Central state management for the Women Safety app.
 * Stores contacts, safe zones, SOS history, device connection, and risk score.
 * All data is persisted locally using AsyncStorage.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useMemo,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
}

export interface SafeZone {
  id: string;
  name: string;
  latitude: string;
  longitude: string;
  radius: string; // in meters
}

export interface SOSEvent {
  id: string;
  date: string;       // ISO string
  riskScore: number;
  location: string;   // human readable
  latitude: string;
  longitude: string;
}

// ─── Context Value Shape ──────────────────────────────────────────────────────

interface AppContextValue {
  // Device simulation
  isConnected: boolean;
  riskScore: number;
  toggleConnection: () => void;

  // Emergency Contacts
  contacts: EmergencyContact[];
  addContact: (c: Omit<EmergencyContact, "id">) => void;
  updateContact: (id: string, c: Omit<EmergencyContact, "id">) => void;
  deleteContact: (id: string) => void;

  // Safe Zones
  safeZones: SafeZone[];
  addSafeZone: (z: Omit<SafeZone, "id">) => void;
  updateSafeZone: (id: string, z: Omit<SafeZone, "id">) => void;
  deleteSafeZone: (id: string) => void;

  // SOS History
  sosHistory: SOSEvent[];
  triggerSOS: () => void;
  clearHistory: () => void;
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const STORAGE_KEYS = {
  contacts: "women_safety_contacts",
  safeZones: "women_safety_safe_zones",
  sosHistory: "women_safety_sos_history",
};

// ─── Demo / Mock Data ─────────────────────────────────────────────────────────

/** Pre-populated demo data so the app looks good on first launch */
const DEMO_CONTACTS: EmergencyContact[] = [
  { id: "demo_c1", name: "Mom", phone: "+1 555-0101" },
  { id: "demo_c2", name: "Sister Priya", phone: "+1 555-0182" },
];

const DEMO_SAFE_ZONES: SafeZone[] = [
  { id: "demo_z1", name: "Home", latitude: "12.9716", longitude: "77.5946", radius: "200" },
  { id: "demo_z2", name: "Office", latitude: "12.9352", longitude: "77.6245", radius: "150" },
];

const DEMO_SOS_HISTORY: SOSEvent[] = [
  {
    id: "demo_h1",
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    riskScore: 8,
    location: "MG Road, Bengaluru",
    latitude: "12.9756",
    longitude: "77.6097",
  },
  {
    id: "demo_h2",
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    riskScore: 5,
    location: "Indiranagar, Bengaluru",
    latitude: "12.9784",
    longitude: "77.6408",
  },
  {
    id: "demo_h3",
    date: new Date(Date.now() - 86400000 * 10).toISOString(),
    riskScore: 9,
    location: "Koramangala, Bengaluru",
    latitude: "12.9352",
    longitude: "77.6245",
  },
];

// ─── Unique ID Helper ─────────────────────────────────────────────────────────

/** Generate a unique ID without using the 'uuid' package (not compatible with Expo Go) */
const genId = () => Date.now().toString() + Math.random().toString(36).substring(2, 9);

// ─── Context ──────────────────────────────────────────────────────────────────

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [riskScore, setRiskScore] = useState(2);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [safeZones, setSafeZones] = useState<SafeZone[]>([]);
  const [sosHistory, setSosHistory] = useState<SOSEvent[]>([]);
  const riskIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Load persisted data on mount ────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const [storedContacts, storedZones, storedHistory] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.contacts),
          AsyncStorage.getItem(STORAGE_KEYS.safeZones),
          AsyncStorage.getItem(STORAGE_KEYS.sosHistory),
        ]);

        // Use demo data if nothing is stored yet (first launch)
        setContacts(storedContacts ? JSON.parse(storedContacts) : DEMO_CONTACTS);
        setSafeZones(storedZones ? JSON.parse(storedZones) : DEMO_SAFE_ZONES);
        setSosHistory(storedHistory ? JSON.parse(storedHistory) : DEMO_SOS_HISTORY);
      } catch (e) {
        console.warn("Failed to load from storage", e);
      }
    })();
  }, []);

  // ── Persist contacts whenever they change ────────────────────────────────────
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.safeZones, JSON.stringify(safeZones));
  }, [safeZones]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.sosHistory, JSON.stringify(sosHistory));
  }, [sosHistory]);

  // ── Simulate Bluetooth risk score updates when connected ─────────────────────
  useEffect(() => {
    if (isConnected) {
      // Simulate sensor data arriving every 3 seconds
      riskIntervalRef.current = setInterval(() => {
        setRiskScore((prev) => {
          // Gradually drift the risk score for a realistic feel
          const delta = (Math.random() - 0.4) * 1.5;
          const next = Math.min(10, Math.max(0, prev + delta));
          return parseFloat(next.toFixed(1));
        });
      }, 3000);
    } else {
      // Reset score when disconnected
      if (riskIntervalRef.current) {
        clearInterval(riskIntervalRef.current);
        riskIntervalRef.current = null;
      }
      setRiskScore(0);
    }

    return () => {
      if (riskIntervalRef.current) clearInterval(riskIntervalRef.current);
    };
  }, [isConnected]);

  // ── Device connection toggle ─────────────────────────────────────────────────
  const toggleConnection = () => {
    setIsConnected((prev) => !prev);
    if (!isConnected) setRiskScore(2); // start with a low score when connecting
  };

  // ── Contact CRUD ─────────────────────────────────────────────────────────────
  const addContact = (c: Omit<EmergencyContact, "id">) => {
    setContacts((prev) => [...prev, { ...c, id: genId() }]);
  };

  const updateContact = (id: string, c: Omit<EmergencyContact, "id">) => {
    setContacts((prev) => prev.map((x) => (x.id === id ? { ...x, ...c } : x)));
  };

  const deleteContact = (id: string) => {
    setContacts((prev) => prev.filter((x) => x.id !== id));
  };

  // ── Safe Zone CRUD ────────────────────────────────────────────────────────────
  const addSafeZone = (z: Omit<SafeZone, "id">) => {
    setSafeZones((prev) => [...prev, { ...z, id: genId() }]);
  };

  const updateSafeZone = (id: string, z: Omit<SafeZone, "id">) => {
    setSafeZones((prev) => prev.map((x) => (x.id === id ? { ...x, ...z } : x)));
  };

  const deleteSafeZone = (id: string) => {
    setSafeZones((prev) => prev.filter((x) => x.id !== id));
  };

  // ── SOS Trigger ───────────────────────────────────────────────────────────────
  const triggerSOS = () => {
    // Simulate location data for the SOS event
    const locations = [
      { location: "MG Road, Bengaluru", latitude: "12.9756", longitude: "77.6097" },
      { location: "Indiranagar, Bengaluru", latitude: "12.9784", longitude: "77.6408" },
      { location: "Koramangala, Bengaluru", latitude: "12.9352", longitude: "77.6245" },
      { location: "Whitefield, Bengaluru", latitude: "12.9698", longitude: "77.7499" },
    ];
    const loc = locations[Math.floor(Math.random() * locations.length)];

    const event: SOSEvent = {
      id: genId(),
      date: new Date().toISOString(),
      riskScore: riskScore,
      ...loc,
    };

    setSosHistory((prev) => [event, ...prev]);
  };

  // ── Clear history ─────────────────────────────────────────────────────────────
  const clearHistory = () => setSosHistory([]);

  // ── Memoize context value to avoid unnecessary re-renders ──────────────────
  const value = useMemo(
    () => ({
      isConnected,
      riskScore,
      toggleConnection,
      contacts,
      addContact,
      updateContact,
      deleteContact,
      safeZones,
      addSafeZone,
      updateSafeZone,
      deleteSafeZone,
      sosHistory,
      triggerSOS,
      clearHistory,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isConnected, riskScore, contacts, safeZones, sosHistory]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** Custom hook to consume the AppContext */
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
