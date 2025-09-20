import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import SearchBar from "@/components/search-bar";
import CategoryFilter from "@/components/category-filter";
import ProductCard from "@/components/product-card";
import BottomNavigation from "@/components/bottom-navigation";
import FloatingActionButton from "@/components/floating-action-button";
import StockReportModal from "@/components/stock-report-modal";
import LocationSelector from "@/components/location-selector";
import { useLocation } from "@/contexts/location-context";
import { ProductWithAvailability } from "@shared/schema";
import { MapPin, Bell, User } from "lucide-react";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showReportModal, setShowReportModal] = useState(false);
  const { location, setLocation } = useLocation();

  const { data: searchResults = [], isLoading } = useQuery<ProductWithAvailability[]>({
    queryKey: ["/api/products/search", searchQuery, selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams({
        q: searchQuery,
        ...(selectedCategory !== "all" && { category: selectedCategory })
      });
      const response = await fetch(`/api/products/search?${params}`);
      if (!response.ok) {
        throw new Error('Failed to search products');
      }
      return response.json();
    },
    enabled: searchQuery.length > 0,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: recentReports = [] } = useQuery({
    queryKey: ["/api/reports"],
  });

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app, you'd reverse geocode this to get city name
          console.log("User location:", position.coords);
        },
        (error) => {
          console.log("Location error:", error);
        }
      );
    }
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };

  const handleLocationChange = (newLocation: { city: string; state: string; lat: number; lng: number }) => {
    setLocation(newLocation);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-bold text-primary flex items-center">
              <MapPin className="mr-2 h-5 w-5" />
              StockFinder
            </h1>
            <div className="flex items-center space-x-3">
              <button 
                className="p-2 hover:bg-accent rounded-full transition-colors"
                data-testid="button-profile"
              >
                <User className="h-5 w-5 text-muted-foreground" />
              </button>
              <button 
                className="p-2 hover:bg-accent rounded-full transition-colors"
                data-testid="button-notifications"
              >
                <Bell className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
          </div>
          
          <SearchBar onSearch={handleSearch} />
        </div>
      </header>

      <CategoryFilter 
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
      />

      <main className="pb-20">
        {/* Location Header */}
        <div className="px-4 py-3 bg-secondary/50">
          <div className="flex items-center justify-between">
            <LocationSelector
              currentLocation={`${location.city}, ${location.state}`}
              onLocationChange={handleLocationChange}
            />
            <span className="text-xs text-muted-foreground">
              (stores nearby)
            </span>
          </div>
        </div>

        {/* Search Results */}
        <div className="px-4 py-4">
          {searchQuery ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold" data-testid="text-search-results">
                  Search Results for "{searchQuery}"
                </h2>
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-card rounded-lg border border-border p-4">
                      <div className="animate-pulse">
                        <div className="h-48 bg-muted rounded mb-4"></div>
                        <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : searchResults.length > 0 ? (
                <div className="space-y-4">
                  {searchResults.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No products found for "{searchQuery}"</p>
                </div>
              )}
            </>
          ) : (
            /* Recent Reports Section */
            <div>
              <h3 className="font-semibold mb-3" data-testid="text-recent-reports">Recent Stock Reports</h3>
              <div className="space-y-3">
                {recentReports.slice(0, 5).map((report: any) => (
                  <div 
                    key={report.id} 
                    className="flex items-start space-x-3 p-3 bg-card rounded-lg border border-border"
                    data-testid={`card-report-${report.id}`}
                  >
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-sm" data-testid={`text-reporter-${report.id}`}>
                          {report.reportedBy}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(report.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-foreground" data-testid={`text-report-content-${report.id}`}>
                        {report.content}
                      </p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          report.status === 'in-stock' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                          report.status === 'low-stock' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                          'bg-red-100 text-red-800 border-red-200'
                        }`}>
                          {report.isVerified ? 'Verified Purchase' : 'Stock Update'}
                        </span>
                        <button 
                          className="text-xs text-muted-foreground hover:text-foreground"
                          data-testid={`button-upvote-${report.id}`}
                        >
                          👍 {report.upvotes}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <FloatingActionButton onClick={() => setShowReportModal(true)} />
      <BottomNavigation currentPage="search" />
      
      <StockReportModal 
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
      />
    </div>
  );
}
