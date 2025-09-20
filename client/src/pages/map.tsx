import { useQuery } from "@tanstack/react-query";
import BottomNavigation from "@/components/bottom-navigation";
import StoreCard from "@/components/store-card";
import { useLocation } from "@/contexts/location-context";
import { StoreWithInventory } from "@shared/schema";
import { MapPin, Navigation } from "lucide-react";

export default function Map() {
  const { location } = useLocation();
  
  const { data: nearbyStores = [], isLoading } = useQuery<StoreWithInventory[]>({
    queryKey: ["/api/stores/nearby", location.lat, location.lng],
    queryFn: async () => {
      const response = await fetch(`/api/stores/nearby?lat=${location.lat}&lng=${location.lng}&radius=50`);
      return response.json();
    }
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-primary flex items-center">
            <MapPin className="mr-2 h-5 w-5" />
            Store Map
          </h1>
        </div>
      </header>

      <main className="pb-20">
        {/* Map Container */}
        <div className="h-80 bg-gradient-to-br from-blue-100 to-green-100 relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Interactive Map</p>
              <p className="text-xs text-muted-foreground">Showing store locations</p>
            </div>
          </div>
          
          {/* Mock store pins */}
          <div className="absolute top-6 left-8 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg">
            <div className="w-2 h-2 bg-primary-foreground rounded-full"></div>
          </div>
          <div className="absolute top-12 right-12 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg">
            <div className="w-2 h-2 bg-primary-foreground rounded-full"></div>
          </div>
          <div className="absolute bottom-8 left-16 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center shadow-lg">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
          <div className="absolute bottom-6 right-8 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-lg">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
        </div>

        {/* Store List */}
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold" data-testid="text-nearby-stores">Nearby Stores</h2>
            <button 
              className="flex items-center text-sm text-primary font-medium hover:underline"
              data-testid="button-current-location"
            >
              <Navigation className="h-4 w-4 mr-1" />
              Current Location
            </button>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-card rounded-lg border border-border p-4">
                  <div className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {nearbyStores.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </div>
          )}
        </div>
      </main>

      <BottomNavigation currentPage="map" />
    </div>
  );
}
