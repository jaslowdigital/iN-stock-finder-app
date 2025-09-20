import { useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Major cities across different states
const locations = [
  { city: "San Francisco", state: "CA", lat: 37.7749, lng: -122.4194 },
  { city: "Los Angeles", state: "CA", lat: 34.0522, lng: -118.2437 },
  { city: "San Diego", state: "CA", lat: 32.7157, lng: -117.1611 },
  { city: "New York", state: "NY", lat: 40.7128, lng: -74.0060 },
  { city: "Brooklyn", state: "NY", lat: 40.6782, lng: -73.9442 },
  { city: "Manhattan", state: "NY", lat: 40.7831, lng: -73.9712 },
  { city: "Chicago", state: "IL", lat: 41.8781, lng: -87.6298 },
  { city: "Houston", state: "TX", lat: 29.7604, lng: -95.3698 },
  { city: "Dallas", state: "TX", lat: 32.7767, lng: -96.7970 },
  { city: "Austin", state: "TX", lat: 30.2672, lng: -97.7431 },
  { city: "Miami", state: "FL", lat: 25.7617, lng: -80.1918 },
  { city: "Orlando", state: "FL", lat: 28.5383, lng: -81.3792 },
  { city: "Tampa", state: "FL", lat: 27.9506, lng: -82.4572 },
  { city: "Phoenix", state: "AZ", lat: 33.4484, lng: -112.0740 },
  { city: "Las Vegas", state: "NV", lat: 36.1699, lng: -115.1398 },
  { city: "Denver", state: "CO", lat: 39.7392, lng: -104.9903 },
  { city: "Seattle", state: "WA", lat: 47.6062, lng: -122.3321 },
  { city: "Portland", state: "OR", lat: 45.5152, lng: -122.6784 },
  { city: "Atlanta", state: "GA", lat: 33.7490, lng: -84.3880 },
  { city: "Nashville", state: "TN", lat: 36.1627, lng: -86.7816 },
  { city: "Charlotte", state: "NC", lat: 35.2271, lng: -80.8431 },
  { city: "Boston", state: "MA", lat: 42.3601, lng: -71.0589 },
  { city: "Philadelphia", state: "PA", lat: 39.9526, lng: -75.1652 },
  { city: "Detroit", state: "MI", lat: 42.3314, lng: -83.0458 },
  { city: "Minneapolis", state: "MN", lat: 44.9778, lng: -93.2650 },
  { city: "Milwaukee", state: "WI", lat: 43.0389, lng: -87.9065 },
  { city: "Kansas City", state: "MO", lat: 39.0997, lng: -94.5786 },
  { city: "St. Louis", state: "MO", lat: 38.6270, lng: -90.1994 },
  { city: "New Orleans", state: "LA", lat: 29.9511, lng: -90.0715 },
  { city: "Salt Lake City", state: "UT", lat: 40.7608, lng: -111.8910 },
  { city: "Oklahoma City", state: "OK", lat: 35.4676, lng: -97.5164 },
  { city: "Albuquerque", state: "NM", lat: 35.0844, lng: -106.6504 },
  { city: "Richmond", state: "VA", lat: 37.5407, lng: -77.4360 },
  { city: "Baltimore", state: "MD", lat: 39.2904, lng: -76.6122 },
  { city: "Columbus", state: "OH", lat: 39.9612, lng: -82.9988 },
  { city: "Cleveland", state: "OH", lat: 41.4993, lng: -81.6944 },
  { city: "Cincinnati", state: "OH", lat: 39.1031, lng: -84.5120 },
  { city: "Indianapolis", state: "IN", lat: 39.7684, lng: -86.1581 },
  { city: "Louisville", state: "KY", lat: 38.2527, lng: -85.7585 },
  { city: "Memphis", state: "TN", lat: 35.1495, lng: -90.0490 },
  { city: "Birmingham", state: "AL", lat: 33.5186, lng: -86.8104 },
  { city: "Jacksonville", state: "FL", lat: 30.3322, lng: -81.6557 },
  { city: "Charleston", state: "SC", lat: 32.7767, lng: -79.9311 },
  { city: "Raleigh", state: "NC", lat: 35.7796, lng: -78.6382 }
];

interface LocationSelectorProps {
  currentLocation: string;
  onLocationChange: (location: { city: string; state: string; lat: number; lng: number }) => void;
}

export default function LocationSelector({ currentLocation, onLocationChange }: LocationSelectorProps) {
  const [selectedLocation, setSelectedLocation] = useState(() => {
    const defaultLocation = locations.find(loc => `${loc.city}, ${loc.state}` === currentLocation);
    return defaultLocation || locations[0];
  });

  const handleLocationSelect = (location: typeof locations[0]) => {
    setSelectedLocation(location);
    onLocationChange(location);
  };

  // Group locations by state
  const locationsByState = locations.reduce((acc, location) => {
    if (!acc[location.state]) {
      acc[location.state] = [];
    }
    acc[location.state].push(location);
    return acc;
  }, {} as Record<string, typeof locations>);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          className="flex items-center gap-2 p-0 h-auto text-left justify-start"
          data-testid="button-location-selector"
        >
          <MapPin className="w-4 h-4 text-primary" />
          <div>
            <div className="font-medium text-foreground">
              {selectedLocation.city}, {selectedLocation.state}
            </div>
            <span className="text-xs text-muted-foreground ml-2">
              Change location
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56 max-h-[400px] overflow-y-auto" data-testid="dropdown-location-menu">
        {Object.entries(locationsByState)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([state, stateLocations]) => (
            <div key={state}>
              <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground">
                {state}
              </DropdownMenuLabel>
              {stateLocations
                .sort((a, b) => a.city.localeCompare(b.city))
                .map((location) => (
                  <DropdownMenuItem
                    key={`${location.city}-${location.state}`}
                    onClick={() => handleLocationSelect(location)}
                    className={`cursor-pointer ${
                      selectedLocation.city === location.city && selectedLocation.state === location.state
                        ? "bg-accent"
                        : ""
                    }`}
                    data-testid={`location-option-${location.city}-${location.state}`}
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3 text-muted-foreground" />
                      <span>{location.city}</span>
                    </div>
                  </DropdownMenuItem>
                ))}
              <DropdownMenuSeparator />
            </div>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}