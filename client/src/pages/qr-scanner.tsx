import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation as useLocationContext } from "@/contexts/location-context";
import BottomNavigation from "@/components/bottom-navigation";
import QRScanner from "@/components/qr-scanner";
import ProductCard from "@/components/product-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ProductWithAvailability } from "@shared/schema";
import { QrCode, Scan, AlertCircle, CheckCircle } from "lucide-react";

export default function QRScannerPage() {
  const [showScanner, setShowScanner] = useState(false);
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const { location } = useLocationContext();

  // Search for product by QR code
  const { data: foundProduct, isLoading, error } = useQuery<ProductWithAvailability>({
    queryKey: ["/api/products/qr", scannedCode, location.lat, location.lng],
    queryFn: async () => {
      if (!scannedCode) return null;
      const response = await fetch(
        `/api/products/qr/${encodeURIComponent(scannedCode)}?lat=${location.lat}&lng=${location.lng}&radius=50`
      );
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Product not found");
        }
        throw new Error("Failed to search for product");
      }
      return response.json();
    },
    enabled: !!scannedCode,
  });

  const handleScanResult = (result: string) => {
    console.log("QR Code scanned:", result);
    setScannedCode(result);
    setShowScanner(false);
    setSearchError(null);
  };

  const handleScanError = (error: string) => {
    console.error("QR scan error:", error);
    setSearchError(error);
    setShowScanner(false);
  };

  const startNewScan = () => {
    setScannedCode(null);
    setSearchError(null);
    setShowScanner(true);
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Header */}
      <div className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
        <div className="container flex items-center justify-between h-16 px-4">
          <div className="flex items-center space-x-2">
            <QrCode className="h-6 w-6" />
            <h1 className="text-xl font-semibold">QR Scanner</h1>
          </div>
          <div className="text-sm text-muted-foreground">
            {location.city}, {location.state}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container px-4 py-6 space-y-6">
        {!scannedCode && !showScanner && (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Scan className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>Scan Product QR Code</CardTitle>
              <CardDescription>
                Point your camera at a QR code on any product to find it in nearby stores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => setShowScanner(true)} 
                className="w-full"
                data-testid="button-start-qr-scanner"
              >
                <QrCode className="h-4 w-4 mr-2" />
                Start QR Scanner
              </Button>
            </CardContent>
          </Card>
        )}

        {searchError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{searchError}</AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error.message === "Product not found" 
                ? "Sorry, we couldn't find this product in our database. Try scanning a different product or check if the QR code is clear and visible."
                : "There was an error searching for the product. Please try again."}
            </AlertDescription>
          </Alert>
        )}

        {isLoading && scannedCode && (
          <Card>
            <CardContent className="flex items-center justify-center py-8">
              <div className="text-center space-y-2">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                <p className="text-sm text-muted-foreground">Searching for product...</p>
                <p className="text-xs text-muted-foreground">QR Code: {scannedCode}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {foundProduct && (
          <div className="space-y-4">
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Product found! Here's where you can find it near you:
              </AlertDescription>
            </Alert>
            
            <ProductCard 
              key={foundProduct.id}
              product={foundProduct}
              data-testid={`product-card-${foundProduct.id}`}
            />
            
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                onClick={startNewScan}
                className="flex-1"
                data-testid="button-scan-another"
              >
                <QrCode className="h-4 w-4 mr-2" />
                Scan Another
              </Button>
            </div>
          </div>
        )}

        {scannedCode && !isLoading && !foundProduct && !error && (
          <Card>
            <CardContent className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Product Not Found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                We couldn't find a product with QR code: <code className="bg-muted px-1 rounded">{scannedCode}</code>
              </p>
              <Button onClick={startNewScan} data-testid="button-try-again">
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScanner
          onScanResult={handleScanResult}
          onClose={() => setShowScanner(false)}
        />
      )}

      <BottomNavigation currentPage="scanner" />
    </div>
  );
}