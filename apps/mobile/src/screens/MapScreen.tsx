import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { useQuery } from '@tanstack/react-query';
import { apiClient, Store } from '../services/api';

export default function MapScreen() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [radius, setRadius] = useState(10);

  // Request location permission and get current location
  useEffect(() => {
    const getLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const userLocation = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: userLocation.coords.latitude,
          longitude: userLocation.coords.longitude,
        });
      }
    };

    getLocation();
  }, []);

  // Get nearby stores
  const { data: stores = [], isLoading } = useQuery({
    queryKey: ['/api/stores/nearby', location?.latitude, location?.longitude, radius],
    queryFn: () => {
      if (!location) return [];
      return apiClient.getNearbyStores(location.latitude, location.longitude, radius);
    },
    enabled: !!location,
  });

  const renderStore = ({ item }: { item: Store }) => (
    <TouchableOpacity style={styles.storeCard}>
      <Text style={styles.storeName}>{item.name}</Text>
      <Text style={styles.storeType}>{item.storeType}</Text>
      <Text style={styles.storeAddress}>
        {item.address}
      </Text>
      <Text style={styles.storeLocation}>
        {item.city}, {item.state} {item.zipCode}
      </Text>
      {item.phone && (
        <Text style={styles.storePhone}>{item.phone}</Text>
      )}
      {item.distance && (
        <Text style={styles.distance}>
          {item.distance.toFixed(1)} miles away
        </Text>
      )}
    </TouchableOpacity>
  );

  const radiusOptions = [5, 10, 25, 50];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nearby Stores</Text>
      
      {!location ? (
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Please enable location services to find nearby stores
          </Text>
        </View>
      ) : (
        <>
          {/* Radius Selector */}
          <View style={styles.radiusContainer}>
            <Text style={styles.radiusLabel}>Search radius:</Text>
            <View style={styles.radiusButtons}>
              {radiusOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.radiusButton,
                    radius === option && styles.radiusButtonActive
                  ]}
                  onPress={() => setRadius(option)}
                >
                  <Text style={[
                    styles.radiusButtonText,
                    radius === option && styles.radiusButtonTextActive
                  ]}>
                    {option} mi
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Current Location */}
          <View style={styles.locationContainer}>
            <Text style={styles.locationText}>
              Your location: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
            </Text>
          </View>

          {/* Stores List */}
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Finding nearby stores...</Text>
            </View>
          ) : (
            <FlatList
              data={stores}
              renderItem={renderStore}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.storesList}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  radiusContainer: {
    marginBottom: 15,
  },
  radiusLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 10,
  },
  radiusButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  radiusButton: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  radiusButtonActive: {
    backgroundColor: '#2563eb',
  },
  radiusButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
  },
  radiusButtonTextActive: {
    color: '#fff',
  },
  locationContainer: {
    backgroundColor: '#f0f9ff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  locationText: {
    fontSize: 12,
    color: '#0369a1',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  storesList: {
    paddingBottom: 20,
  },
  storeCard: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  storeName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  storeType: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '500',
    marginBottom: 5,
  },
  storeAddress: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 2,
  },
  storeLocation: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 5,
  },
  storePhone: {
    fontSize: 14,
    color: '#059669',
    marginBottom: 5,
  },
  distance: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '500',
  },
});