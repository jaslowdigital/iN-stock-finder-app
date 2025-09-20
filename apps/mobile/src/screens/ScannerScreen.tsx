import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { BarCodeScanner } from 'expo-barcode-scanner';
import * as Location from 'expo-location';
import { useQuery } from '@tanstack/react-query';
import { apiClient, StoreInventory } from '../services/api';

export default function ScannerScreen() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  // Request camera permission
  useEffect(() => {
    const getBarCodeScannerPermissions = async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    };

    getBarCodeScannerPermissions();
  }, []);

  // Request location permission
  useEffect(() => {
    const getLocationPermission = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const userLocation = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: userLocation.coords.latitude,
          longitude: userLocation.coords.longitude,
        });
      }
    };

    getLocationPermission();
  }, []);

  // Search for product by QR code
  const { data: storeInventories = [], isLoading } = useQuery({
    queryKey: ['/api/products/qr', qrCode, location?.latitude, location?.longitude],
    queryFn: () => {
      if (!qrCode || !location) return [];
      return apiClient.getProductByQR(qrCode, location.latitude, location.longitude, 50);
    },
    enabled: !!qrCode && !!location,
  });

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    setScanned(true);
    setQrCode(data);
    Alert.alert(
      'QR Code Scanned!',
      `Searching for product with code: ${data}`,
      [{ text: 'OK', onPress: () => setScanned(false) }]
    );
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No access to camera</Text>
        <Text style={styles.helpText}>
          Please grant camera permission in your device settings to scan QR codes.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.scannerContainer}>
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
          style={styles.scanner}
        />
        
        {/* Scan overlay */}
        <View style={styles.overlay}>
          <View style={styles.scanArea}>
            <Text style={styles.scanText}>
              Position QR code within the frame
            </Text>
          </View>
        </View>

        {/* Reset button */}
        {scanned && (
          <TouchableOpacity 
            style={styles.resetButton}
            onPress={() => setScanned(false)}
          >
            <Text style={styles.resetButtonText}>Tap to Scan Again</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Results */}
      {qrCode && (
        <View style={styles.resultsContainer}>
          <Text style={styles.resultsTitle}>Search Results</Text>
          {isLoading ? (
            <Text style={styles.loadingText}>Searching nearby stores...</Text>
          ) : storeInventories.length > 0 ? (
            storeInventories.map((inventory: StoreInventory) => (
              <View key={inventory.id} style={styles.storeCard}>
                <Text style={styles.storeName}>{inventory.store.name}</Text>
                <Text style={styles.storeAddress}>
                  {inventory.store.address}, {inventory.store.city}
                </Text>
                <Text style={styles.productName}>{inventory.product.name}</Text>
                <Text style={styles.quantity}>
                  Stock: {inventory.quantity > 0 ? `${inventory.quantity} available` : 'Out of stock'}
                </Text>
                {inventory.store.distance && (
                  <Text style={styles.distance}>
                    {inventory.store.distance.toFixed(1)} miles away
                  </Text>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.noResultsText}>
              No nearby stores found with this product
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scannerContainer: {
    flex: 1,
    position: 'relative',
  },
  scanner: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  resetButton: {
    position: 'absolute',
    bottom: 50,
    left: 20,
    right: 20,
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultsContainer: {
    backgroundColor: '#fff',
    padding: 20,
    maxHeight: 300,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  loadingText: {
    textAlign: 'center',
    color: '#6b7280',
    fontStyle: 'italic',
  },
  storeCard: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  storeName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  storeAddress: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 10,
  },
  productName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
  },
  quantity: {
    fontSize: 14,
    color: '#059669',
    marginBottom: 5,
  },
  distance: {
    fontSize: 12,
    color: '#9ca3af',
  },
  noResultsText: {
    textAlign: 'center',
    color: '#6b7280',
    fontStyle: 'italic',
  },
  errorText: {
    fontSize: 18,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 10,
  },
  helpText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});