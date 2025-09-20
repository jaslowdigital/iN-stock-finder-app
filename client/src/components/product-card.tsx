import { Star, Clock, Users } from "lucide-react";
import { ProductWithAvailability } from "@shared/schema";

interface ProductCardProps {
  product: ProductWithAvailability;
}

export default function ProductCard({ product }: ProductCardProps) {
  const getStockStatusClass = (status: string) => {
    switch (status) {
      case "in-stock":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "low-stock":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "out-of-stock":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStockIcon = (status: string) => {
    switch (status) {
      case "in-stock":
        return "✓";
      case "low-stock":
        return "⚠";
      case "out-of-stock":
        return "✗";
      default:
        return "?";
    }
  };

  const getStockText = (status: string, quantity: number) => {
    switch (status) {
      case "in-stock":
        return quantity > 3 ? `${quantity}+ in stock` : `${quantity} in stock`;
      case "low-stock":
        return `${quantity} left`;
      case "out-of-stock":
        return "Out of Stock";
      default:
        return "Unknown";
    }
  };

  return (
    <div 
      className="bg-card rounded-lg border border-border overflow-hidden transition-all duration-200 hover:shadow-lg"
      data-testid={`card-product-${product.id}`}
    >
      <div className="relative">
        <img
          src={product.imageUrl || "https://via.placeholder.com/400x300"}
          alt={product.name}
          className="w-full h-48 object-cover"
          data-testid={`img-product-${product.id}`}
        />
        <div className="absolute top-2 right-2">
          <span 
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
              product.stores.some(store => store.inventory.status === "in-stock")
                ? getStockStatusClass("in-stock")
                : product.stores.some(store => store.inventory.status === "low-stock")
                ? getStockStatusClass("low-stock")
                : getStockStatusClass("out-of-stock")
            }`}
          >
            {product.stores.some(store => store.inventory.status === "in-stock")
              ? `${getStockIcon("in-stock")} In Stock`
              : product.stores.some(store => store.inventory.status === "low-stock")
              ? `${getStockIcon("low-stock")} Low Stock`
              : `${getStockIcon("out-of-stock")} Out of Stock`
            }
          </span>
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="font-semibold text-foreground mb-1" data-testid={`text-product-name-${product.id}`}>
          {product.name}
        </h3>
        <p className="text-muted-foreground text-sm mb-3" data-testid={`text-product-description-${product.id}`}>
          {product.description}
        </p>

        <div className="flex items-center justify-between mb-3">
          <span className="text-lg font-bold text-foreground" data-testid={`text-product-price-${product.id}`}>
            ${product.price}
          </span>
          <div className="flex items-center">
            <div className="flex text-yellow-400 mr-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(parseFloat(product.rating || "0"))
                      ? "fill-current"
                      : "fill-none"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground" data-testid={`text-product-rating-${product.id}`}>
              {product.rating} ({product.reviewCount})
            </span>
          </div>
        </div>

        {/* Store Availability */}
        <div className="space-y-2">
          {product.stores.slice(0, 3).map((store) => (
            <div
              key={store.id}
              className="flex items-center justify-between py-2 px-3 bg-secondary rounded-md"
              data-testid={`store-availability-${store.id}`}
            >
              <div className="flex items-center">
                <div className="w-2 h-2 bg-primary rounded-full mr-2"></div>
                <div>
                  <span className="font-medium text-sm" data-testid={`text-store-name-${store.id}`}>
                    {store.name}
                  </span>
                  <p className="text-xs text-muted-foreground" data-testid={`text-store-distance-${store.id}`}>
                    {store.distance?.toFixed(1)} miles away
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <span 
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    getStockStatusClass(store.inventory.status)
                  }`}
                  data-testid={`status-${store.id}`}
                >
                  {getStockIcon(store.inventory.status)} {getStockText(store.inventory.status, store.inventory.quantity)}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center text-xs text-muted-foreground">
            <Clock className="h-3 w-3 mr-1" />
            <span data-testid={`text-last-updated-${product.id}`}>
              Updated {Math.floor(Math.random() * 30)} min ago
            </span>
          </div>
          <div className="flex items-center text-xs text-muted-foreground">
            <Users className="h-3 w-3 mr-1" />
            <span data-testid={`text-report-count-${product.id}`}>
              {product.recentReports.length} user reports
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
