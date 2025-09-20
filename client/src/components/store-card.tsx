import { Clock, Phone, Navigation, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoreWithInventory } from "@shared/schema";

interface StoreCardProps {
  store: StoreWithInventory;
}

export default function StoreCard({ store }: StoreCardProps) {
  const getOpenStatus = () => {
    // Simple logic to determine if store is open (in a real app, you'd check actual hours)
    const currentHour = new Date().getHours();
    const isOpen = currentHour >= 8 && currentHour <= 21;
    return { isOpen, status: isOpen ? "Open" : "Closed" };
  };

  const { isOpen, status } = getOpenStatus();
  const inStockCount = store.inventory.filter(item => item.status === "in-stock").length;

  return (
    <div 
      className="bg-card rounded-lg border border-border p-4 transition-all duration-200 hover:shadow-md"
      data-testid={`card-store-${store.id}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center mb-2">
            <h4 className="font-semibold" data-testid={`text-store-name-${store.id}`}>
              {store.name}
            </h4>
            <span 
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ml-2 ${
                isOpen 
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200" 
                  : "bg-red-100 text-red-800 border-red-200"
              }`}
            >
              <div className={`w-2 h-2 rounded-full mr-1 ${isOpen ? "bg-emerald-500" : "bg-red-500"}`}></div>
              {status}
            </span>
          </div>
          
          <p className="text-sm text-muted-foreground mb-2" data-testid={`text-store-address-${store.id}`}>
            {store.address}, {store.city}, {store.state} {store.zipCode}
          </p>
          
          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
            <span className="flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              Closes 9 PM
            </span>
            {store.phone && (
              <span className="flex items-center">
                <Phone className="h-3 w-3 mr-1" />
                {store.phone}
              </span>
            )}
            {store.distance && (
              <span className="flex items-center">
                <Navigation className="h-3 w-3 mr-1" />
                {store.distance.toFixed(1)} miles
              </span>
            )}
          </div>
        </div>
        
        <div className="flex flex-col items-end space-y-2">
          <Button 
            size="sm" 
            className="px-3 py-1 text-xs font-medium"
            data-testid={`button-directions-${store.id}`}
          >
            Directions
          </Button>
          <div className="text-xs text-muted-foreground flex items-center">
            <Package className="h-3 w-3 mr-1" />
            <span data-testid={`text-stock-count-${store.id}`}>
              {inStockCount} items in stock
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
