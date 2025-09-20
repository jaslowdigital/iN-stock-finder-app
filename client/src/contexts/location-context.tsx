import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface LocationState {
  city: string;
  state: string;
  lat: number;
  lng: number;
}

interface LocationContextType {
  location: LocationState;
  setLocation: (location: LocationState) => void;
}

const defaultLocation: LocationState = {
  city: "San Francisco",
  state: "CA", 
  lat: 37.7749,
  lng: -122.4194
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocationState] = useState<LocationState>(() => {
    // Try to get from localStorage first
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('userLocation');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return defaultLocation;
        }
      }
    }
    return defaultLocation;
  });

  const setLocation = (newLocation: LocationState) => {
    setLocationState(newLocation);
    // Persist to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('userLocation', JSON.stringify(newLocation));
    }
  };

  return (
    <LocationContext.Provider value={{ location, setLocation }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}