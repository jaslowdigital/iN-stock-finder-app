import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Import screens (we'll create these next)
import HomeScreen from './src/screens/HomeScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import MapScreen from './src/screens/MapScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

// Create query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: '#2563eb',
              tabBarInactiveTintColor: '#6b7280',
              tabBarStyle: {
                backgroundColor: '#ffffff',
                borderTopWidth: 1,
                borderTopColor: '#e5e7eb',
                paddingBottom: 5,
                paddingTop: 5,
                height: 60,
              },
            }}
          >
            <Tab.Screen 
              name="Home" 
              component={HomeScreen}
              options={{
                tabBarLabel: 'Search',
                tabBarIcon: ({ focused, color, size }) => (
                  // We'll add icons later
                  <View style={{ width: size, height: size, backgroundColor: color }} />
                ),
              }}
            />
            <Tab.Screen 
              name="Scanner" 
              component={ScannerScreen}
              options={{
                tabBarLabel: 'Scan',
                tabBarIcon: ({ focused, color, size }) => (
                  <View style={{ width: size, height: size, backgroundColor: color }} />
                ),
              }}
            />
            <Tab.Screen 
              name="Map" 
              component={MapScreen}
              options={{
                tabBarLabel: 'Map',
                tabBarIcon: ({ focused, color, size }) => (
                  <View style={{ width: size, height: size, backgroundColor: color }} />
                ),
              }}
            />
            <Tab.Screen 
              name="Favorites" 
              component={FavoritesScreen}
              options={{
                tabBarLabel: 'Favorites',
                tabBarIcon: ({ focused, color, size }) => (
                  <View style={{ width: size, height: size, backgroundColor: color }} />
                ),
              }}
            />
            <Tab.Screen 
              name="Reports" 
              component={ReportsScreen}
              options={{
                tabBarLabel: 'Reports',
                tabBarIcon: ({ focused, color, size }) => (
                  <View style={{ width: size, height: size, backgroundColor: color }} />
                ),
              }}
            />
            <Tab.Screen 
              name="Profile" 
              component={ProfileScreen}
              options={{
                tabBarLabel: 'Profile',
                tabBarIcon: ({ focused, color, size }) => (
                  <View style={{ width: size, height: size, backgroundColor: color }} />
                ),
              }}
            />
          </Tab.Navigator>
          <StatusBar style="auto" />
        </NavigationContainer>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
