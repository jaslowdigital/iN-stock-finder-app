import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Camera, X, CheckCircle } from "lucide-react";

interface QRScannerProps {
  onScanResult: (result: string) => void;
  onClose: () => void;
}

export default function QRScanner({ onScanResult, onClose }: QRScannerProps) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanned, setScanned] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const scannerElementId = "qr-scanner-container";

  const initializeScanner = () => {
    const config = {
      qrbox: { width: 250, height: 250 },
      fps: 10,
      aspectRatio: 1.0,
    };

    scannerRef.current = new Html5QrcodeScanner(scannerElementId, config, false);

    scannerRef.current.render(
      (decodedText, decodedResult) => {
        // QR code successfully scanned
        console.log(`QR Code detected: ${decodedText}`, decodedResult);
        setScanned(true);
        setScanning(false);
        
        // Clean up scanner
        if (scannerRef.current) {
          scannerRef.current.clear().catch(console.error);
        }
        
        onScanResult(decodedText);
      },
      (error) => {
        // Handle scan failure (usually not critical)
        console.warn(`QR Code scan error: ${error}`);
      }
    );

    setScanning(true);
    setError(null);
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().then(() => {
        setScanning(false);
        setScanned(false);
      }).catch((error) => {
        console.error("Failed to clear scanner:", error);
        setScanning(false);
        setScanned(false);
      });
    }
  };

  const startScanning = () => {
    setError(null);
    setScanned(false);
    try {
      initializeScanner();
    } catch (err) {
      setError("Failed to initialize camera. Please make sure camera permissions are enabled.");
      console.error("Scanner initialization error:", err);
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup scanner on component unmount
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Camera className="h-5 w-5" />
              <CardTitle>Scan QR Code</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-scanner"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <CardDescription>
            Point your camera at a QR code on a product to find it in nearby stores
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!scanning && !scanned && (
            <Button 
              onClick={startScanning} 
              className="w-full"
              data-testid="button-start-scanning"
            >
              <Camera className="h-4 w-4 mr-2" />
              Start Camera
            </Button>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {scanned && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                QR code scanned successfully! Searching for product...
              </AlertDescription>
            </Alert>
          )}

          <div 
            id={scannerElementId} 
            className={scanning ? "block" : "hidden"}
            data-testid="qr-scanner-camera"
          />

          {scanning && (
            <div className="flex space-x-2">
              <Button 
                variant="secondary" 
                onClick={stopScanner}
                className="flex-1"
                data-testid="button-stop-scanning"
              >
                Stop Camera
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}