# StockFinder Mobile App

This is the mobile application for StockFinder, built with Expo React Native for iOS and Android.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Expo CLI installed: `npm install -g @expo/cli`
- For iOS: Xcode and iOS Simulator
- For Android: Android Studio and Android Emulator

### Development Setup

1. **Install dependencies:**
   ```bash
   cd apps/mobile
   npm install
   ```

2. **Start the backend server:**
   ```bash
   # From project root
   npm run dev
   ```
   The backend will run on http://localhost:5000

3. **Set API URL and start the mobile app:**
   ```bash
   cd apps/mobile
   EXPO_PUBLIC_API_URL=http://localhost:5000 expo start
   # Or for device testing:
   EXPO_PUBLIC_API_URL=http://YOUR_LAN_IP:5000 expo start --tunnel
   ```

4. **Run on device/simulator:**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app for physical device

## 📱 Features

### ✅ Implemented
- **Product Search**: Search products with category filtering
- **QR Code Scanning**: Native camera QR scanning with permissions
- **Location Services**: Find nearby stores using GPS
- **Stock Reports**: View community stock reports
- **Store Finder**: Map view with nearby store locations
- **Cross-Platform**: Works on both iOS and Android

### 🔧 Key Functionality
- **Camera Permissions**: Automatically requests camera access for QR scanning
- **Location Permissions**: Requests location access for nearby store finding
- **Real-time Data**: Connects to backend API for live product/store data
- **Offline Ready**: Basic UI works without network (data fetching requires connection)

## 🏗️ Architecture

### Backend Integration
- Connects to Express.js backend on port 5000
- Uses React Query for data fetching and caching
- Typed API client for all backend communication

### Navigation Structure
- **Home**: Product search with category filtering
- **Scanner**: QR code scanning with camera
- **Map**: Nearby stores with location services
- **Favorites**: Saved products (placeholder)
- **Reports**: Community stock reports
- **Profile**: User settings (placeholder)

### Permissions Required
- **Camera**: For QR code scanning
- **Location**: For finding nearby stores

## 📦 App Store Distribution

### Build Commands
```bash
# Development build
eas build --profile development

# Production iOS build
eas build --platform ios --profile production-store

# Production Android build  
eas build --platform android --profile production-store
```

### App Store Configuration
- **Bundle ID**: `com.stockfinder.app`
- **App Name**: StockFinder
- **Version**: 1.0.0

### Before Publishing
1. Update app icons in `assets/` directory
2. Configure proper API URL for production
3. Test on physical devices
4. Submit to Apple App Store and Google Play Store

## 🛠️ Development Notes

### API Configuration
- Development: `http://localhost:5000`
- Production: Update `extra.API_URL` in app.json

### Dependencies
- Expo SDK 54
- React Navigation 7
- React Query 5
- Expo Barcode Scanner
- Expo Location

### Known Issues
- LSP diagnostics show import errors (expected until dependencies are installed)
- Icons are placeholder squares (replace with proper icons)
- Some features are UI-only placeholders (Favorites, Profile details)

## 🔧 Troubleshooting

### Common Issues
1. **Metro bundler errors**: Clear cache with `expo start --clear`
2. **Permission denied**: Check device settings for camera/location permissions
3. **Network errors**: Ensure backend is running on port 5000
4. **Build failures**: Run `expo doctor` to check configuration

### Development Tips
- Use `expo start --tunnel` for external device testing
- Check `expo logs` for debugging information
- Use React DevTools for debugging (install Expo DevTools)