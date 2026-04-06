# PearlHub Pro - Mobile App Documentation

**Last Updated:** April 6, 2026  
**Platform:** Flutter 3.11.3  
**Supported OS:** Android 5.0+ (API 21), iOS 12+ (planned)  
**Current Version:** 1.0.0+1

---

## Table of Contents
1. [Project Structure](#project-structure)
2. [Architecture](#architecture)
3. [State Management](#state-management)
4. [API Integration](#api-integration)
5. [Screens & Features](#screens--features)
6. [Build Configuration](#build-configuration)
7. [Play Store Readiness](#play-store-readiness)
8. [Known Issues & Roadmap](#known-issues--roadmap)

---

## Project Structure

```
mobile/
├── android/                     # Android-specific configuration
│   ├── app/
│   │   ├── src/main/AndroidManifest.xml  # ⚠️ Needs permissions
│   │   └── build.gradle.kts              # ⚠️ Needs package name change
│   └── gradle/
├── ios/                         # iOS configuration (future)
├── lib/
│   ├── main.dart               # App entry point
│   ├── core/
│   │   ├── config/
│   │   │   └── app_config.dart          # ⚠️ Needs API URL fix
│   │   ├── network/
│   │   │   └── api_client.dart          # ✅ 30+ API methods
│   │   ├── models.dart                  # ✅ 12 data models
│   │   └── providers.dart               # Riverpod providers
│   ├── features/
│   │   ├── auth/
│   │   │   ├── login_screen.dart        # ✅ Complete
│   │   │   ├── register_screen.dart     # ✅ Complete
│   │   │   └── profile_screen.dart      # ✅ Complete
│   │   ├── listings/
│   │   │   ├── listings_screen.dart     # ✅ Search & Categories
│   │   │   ├── listing_detail_screen.dart # ✅ Booking form
│   │   │   └── favorites_screen.dart    # ✅ Complete
│   │   ├── bookings/
│   │   │   ├── bookings_screen.dart     # ✅ 5-tab filter
│   │   │   └── booking_detail_screen.dart # ✅ Cancel support
│   │   ├── wallet/
│   │   │   └── wallet_screen.dart       # ✅ Balance + Payout
│   │   ├── chat/
│   │   │   ├── conversations_screen.dart # ✅ Complete
│   │   │   └── chat_screen.dart         # ✅ Message bubbles
│   │   ├── taxi/
│   │   │   ├── taxi_screen.dart         # ✅ FlutterMap + ride request
│   │   │   └── ride_history_screen.dart # ✅ Complete
│   │   └── notifications/
│   │       └── notifications_screen.dart # ✅ Complete
│   ├── widgets/                # Shared UI components
│   └── utils/                  # Helpers, constants
├── assets/                     # ⚠️ Needs app icon
│   ├── images/
│   └── fonts/
├── pubspec.yaml                # ✅ Dependencies configured
└── README.md
```

---

## Architecture

### Clean Architecture Pattern

```
┌─────────────────────────────────────────────────────────┐
│                  PRESENTATION LAYER                      │
│                  (Screens & Widgets)                     │
│                                                          │
│  ├─ LoginScreen                                         │
│  ├─ ListingsScreen                                      │
│  ├─ BookingDetailScreen                                 │
│  └─ ...                                                  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              STATE MANAGEMENT LAYER                      │
│              (Riverpod Providers)                        │
│                                                          │
│  ├─ authProvider → Manages user session                 │
│  ├─ listingsProvider → Fetches/caches listings          │
│  ├─ bookingsProvider → Manages bookings state           │
│  └─ ...                                                  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   DATA LAYER                             │
│                (API Client + Models)                     │
│                                                          │
│  ├─ ApiClient (Dio)                                     │
│  │   ├─ Request interceptor (add token)                 │
│  │   ├─ Response interceptor (handle errors)            │
│  │   └─ 30+ API methods                                 │
│  │                                                       │
│  └─ Models                                               │
│      ├─ User.fromJson()                                 │
│      ├─ Listing.fromJson()                              │
│      └─ ... (12 total)                                   │
└─────────────────────────────────────────────────────────┘
```

### Directory Structure Best Practices

**Features:** Organized by feature/domain, not by type
```
features/
  auth/
    - login_screen.dart
    - register_screen.dart
    - auth_provider.dart
  listings/
    - listings_screen.dart
    - listing_detail_screen.dart
    - listings_provider.dart
```

**Benefits:**
- High cohesion (related code together)
- Easy to find functionality
- Scalable to 50+ screens

---

## State Management

### Riverpod 2.6.1

**Why Riverpod?**
- Compile-time safety (vs Provider)
- No BuildContext needed
- Easier testing
- Better performance
- Auto-dispose by default

### Provider Examples

**Auth Provider:**
```dart
// core/providers.dart
final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(ref.read(apiClientProvider));
});

class AuthNotifier extends StateNotifier<AuthState> {
  final ApiClient _apiClient;
  
  AuthNotifier(this._apiClient) : super(AuthState.initial()) {
    _checkAuthStatus();
  }
  
  Future<void> login(String email, String password) async {
    state = state.copyWith(isLoading: true);
    try {
      final response = await _apiClient.login(email, password);
      await _saveToken(response.token);
      state = state.copyWith(
        isLoading: false,
        user: response.user,
        isAuthenticated: true,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }
}
```

**Listings Provider:**
```dart
final listingsProvider = FutureProvider.family<List<Listing>, ListingsFilter>(
  (ref, filter) async {
    final apiClient = ref.read(apiClientProvider);
    return apiClient.getListings(
      categoryId: filter.categoryId,
      city: filter.city,
      minPrice: filter.minPrice,
      maxPrice: filter.maxPrice,
    );
  },
);
```

**Usage in Widget:**
```dart
class ListingsScreen extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final listingsAsync = ref.watch(listingsProvider(currentFilter));
    
    return listingsAsync.when(
      data: (listings) => ListView.builder(...),
      loading: () => ShimmerLoadingList(),
      error: (error, stack) => ErrorMessage(error),
    );
  }
}
```

---

## API Integration

### ApiClient (Dio 5.9.0)

**Location:** `lib/core/network/api_client.dart`

**Configuration:**
```dart
class ApiClient {
  final Dio _dio;
  
  ApiClient() : _dio = Dio(BaseOptions(
    baseUrl: AppConfig.apiBaseUrl,  // ⚠️ Currently localhost:8000
    connectTimeout: const Duration(seconds: 30),
    receiveTimeout: const Duration(seconds: 30),
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
  )) {
    _dio.interceptors.add(AuthInterceptor());
    _dio.interceptors.add(LoggingInterceptor());
  }
}
```

**Auth Interceptor:**
```dart
class AuthInterceptor extends Interceptor {
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) async {
    final token = await _secureStorage.read(key: 'auth_token');
    if (token != null) {
      options.headers['Authorization'] = 'Bearer $token';
    }
    handler.next(options);
  }
}
```

### Complete API Method List (30+ methods)

**Auth (5 methods):**
- ✅ `login(email, password)` → `{token, user}`
- ✅ `register(name, email, password, phone, role)` → `{token, user}`
- ✅ `logout()` → void
- ✅ `me()` → `User`
- ✅ `updateProfile(name, phone, bio, avatar)` → `User`

**Listings (8 methods):**
- ✅ `getListings({categoryId, city, minPrice, maxPrice, search, sort, page})` → `PaginatedResponse<Listing>`
- ✅ `getListing(int id)` → `Listing`
- ✅ `createListing(ListingData data)` → `Listing`
- ✅ `updateListing(int id, ListingData data)` → `Listing`
- ✅ `deleteListing(int id)` → void
- ✅ `getListingReviews(int id)` → `List<Review>`
- ✅ `getCategories()` → `List<Category>`
- ✅ `searchListings(String query)` → `List<Listing>`

**Bookings (5 methods):**
- ✅ `getBookings({status, role, page})` → `PaginatedResponse<Booking>`
- ✅ `getBooking(int id)` → `Booking`
- ✅ `createBooking(int listingId, startDate, endDate, notes)` → `{booking, paymentUrl}`
- ✅ `updateBooking(int id, status)` → `Booking`
- ✅ `cancelBooking(int id)` → `{message, refund}`

**Favorites (2 methods):**
- ✅ `getFavorites(page)` → `PaginatedResponse<Favorite>`
- ✅ `toggleFavorite(int listingId)` → `{message, isFavorited}`

**Wallet (2 methods):**
- ✅ `getWallet()` → `WalletData`
- ✅ `requestPayout(amount, bankName, accountNumber, accountHolder, branch)` → `Payout`

**Reviews (3 methods):**
- ✅ `createReview(listingId, bookingId, rating, comment)` → `Review`
- ✅ `updateReview(int id, rating, comment)` → `Review`
- ✅ `deleteReview(int id)` → void

**Conversations & Messages (4 methods):**
- ✅ `getConversations(page)` → `PaginatedResponse<Conversation>`
- ✅ `createConversation(listingId, recipientId, message)` → `Conversation`
- ✅ `getConversation(int id)` → `Conversation`
- ✅ `getMessages(int conversationId, page)` → `PaginatedResponse<Message>`
- ✅ `sendMessage(int conversationId, content)` → `Message`

**Notifications (2 methods):**
- ✅ `getNotifications({unreadOnly, page})` → `PaginatedResponse<Notification>`
- ✅ `markNotificationRead(int id)` → void

**Taxi/Rides (4 methods):**
- ✅ `getRides({status, page})` → `PaginatedResponse<TaxiRide>`
- ✅ `requestRide(pickupLocation, dropoffLocation, vehicleType, notes)` → `TaxiRide`
- ✅ `getRide(int id)` → `TaxiRide`
- ✅ `cancelRide(int id)` → void

**KYC (1 method):**
- ✅ `submitKyc(documentType, documentNumber, frontImage, backImage, selfie)` → `KycVerification`

---

## Screens & Features

### 1. Authentication (3 screens)

**LoginScreen:**
- Email/password form
- Remember me checkbox
- "Forgot password" link
- Social login (Google/Facebook) - future phase
- Registration redirect

**RegisterScreen:**
- Name, email, password, phone, role selection
- Password strength indicator
- Terms & conditions checkbox
- Success → Auto-login

**ProfileScreen:**
- Avatar upload (camera/gallery)
- Edit name, phone, bio
- View stats (listings, reviews, rating)
- Logout button

### 2. Listings (3 screens)

**ListingsScreen:**
```dart
Features:
- Search bar with debounce (500ms)
- Category tabs (horizontal scroll)
- Filter sheet (price, city, sort)
- Infinite scroll pagination
- Shimmer loading effect
- Pull-to-refresh
- Empty state with illustration
```

**ListingDetailScreen:**
```dart
Features:
- Image carousel (swipe/pagination dots)
- Price, location, provider info
- Amenities chips
- Description (expandable)
- Reviews section (show 3, link to all)
- Map view (FlutterMap with OSM)
- Favorite button (heart icon)
- "Book Now" button → Booking form
```

**FavoritesScreen:**
- Grid/List toggle
- Remove from favorites
- Direct link to listing detail

### 3. Bookings (2 screens)

**BookingsScreen:**
```dart
Tabs (5):
1. All
2. Pending (awaiting provider)
3. Confirmed
4. Completed
5. Cancelled

Features:
- Status badge colors
- Quick actions (view, cancel, review)
- Shimmer loading
```

**BookingDetailScreen:**
```dart
Displays:
- Listing preview card
- Dates, total price breakdown
- Payment info (transaction ID, method)
- Provider contact (call/message buttons)
- Status timeline
- Cancel booking button (if allowed)
- Leave review button (after completion)
```

### 4. Wallet (1 screen)

**WalletScreen:**
```dart
Sections:
1. Balance Card
   - Available balance
   - Pending balance
   - Total earned/withdrawn
   
2. Payout Button
   - Opens bank details form
   - Min amount: LKR 1,000
   
3. Transaction History
   - Credit (green) / Debit (red)
   - Booking reference
   - Date/time
   - Pagination
```

### 5. Chat (2 screens)

**ConversationsScreen:**
- List of conversations
- Unread count badge
- Last message preview
- Timestamp (timeago format: "2 hours ago")
- Pull-to-refresh

**ChatScreen:**
```dart
Features:
- Message bubbles (sent/received)
- Timestamp for each message
- Text input + send button
- Auto-scroll to bottom
- Load more (pagination)
- FCM push notification when app backgrounded
```

**⚠️ Limitation:** Not real-time WebSocket, uses polling (5s interval when screen active)

### 6. Taxi (2 screens)

**TaxiScreen:**
```dart
Features:
- FlutterMap with OpenStreetMap tiles
- Current location button (GPS)
- Search pickup/dropoff (geocoding)
- Draggable map markers
- Vehicle type selector (car/van/tuk)
- Estimated distance & price
- "Request Ride" button
```

**RideHistoryScreen:**
- Completed rides
- Pickup/dropoff addresses
- Distance, price, driver info
- Rating/review option

### 7. Notifications (1 screen)

**NotificationsScreen:**
- Grouped by date (Today, Yesterday, Older)
- Unread indicator (blue dot)
- Tap to navigate (booking/message/etc.)
- Mark all read button
- Empty state illustration

---

## Build Configuration

### Dependencies (pubspec.yaml)

```yaml
dependencies:
  flutter:
    sdk: flutter
  
  # State Management
  flutter_riverpod: ^2.6.1
  
  # Networking
  dio: ^5.9.0
  
  # Local Storage
  flutter_secure_storage: ^9.2.4
  shared_preferences: ^2.3.5
  
  # UI
  cached_network_image: ^3.4.1
  shimmer: ^3.0.0
  timeago: ^3.7.0
  
  # Maps
  flutter_map: ^8.2.1
  latlong2: ^0.9.1
  
  # Navigation
  go_router: ^16.2.1
  
  # Notifications
  firebase_core: ^3.25.0
  firebase_messaging: ^16.0.2
  
  # Image Picker
  image_picker: ^1.2.0
  
  # Utilities
  intl: ^0.20.2
  url_launcher: ^6.4.1
```

### Android Configuration

**File:** `mobile/android/app/build.gradle.kts`

**⚠️ CRITICAL ISSUES TO FIX:**

```kotlin
// LINE 9: Change package name
namespace = "lk.pearlhub.app"  // ❌ Currently: com.example.mobile

// LINE 24: Change application ID
applicationId = "lk.pearlhub.app"  // ❌ Currently: com.example.mobile

// After LINE 32: Add release signing
signingConfigs {
    create("release") {
        // ⚠️ Need to create keystore first
        storeFile = file("pearlhub-release.jks")
        storePassword = System.getenv("KEYSTORE_PASSWORD")
        keyAlias = "pearlhub"
        keyPassword = System.getenv("KEY_PASSWORD")
    }
}

// LINE 38: Use release signing
signingConfig = signingConfigs.getByName("release")  // ❌ Currently: debug
```

**File:** `mobile/android/app/src/main/AndroidManifest.xml`

**⚠️ CRITICAL MISSING PERMISSIONS:**

```xml
<manifest>
    <!-- ❌ ADD THESE BEFORE <application> -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.CAMERA" />
    
    <uses-feature 
        android:name="android.hardware.location.gps"
        android:required="false" />
    
    <application
        android:label="PearlHub Pro"  <!-- ❌ Currently: "mobile" -->
        android:usesCleartextTraffic="true"  <!-- ❌ ADD for dev API -->
        ...
    >
        <!-- ❌ ADD deep link for payment returns -->
        <intent-filter>
            <action android:name="android.intent.action.VIEW" />
            <category android:name="android.intent.category.DEFAULT" />
            <category android:name="android.intent.category.BROWSABLE" />
            <data android:scheme="pearlhub" android:host="payment" />
        </intent-filter>
        
        <!-- ❌ ADD for url_launcher (opening browser) -->
        <queries>
            <intent>
                <action android:name="android.intent.action.VIEW" />
                <data android:scheme="http" />
            </intent>
            <intent>
                <action android:name="android.intent.action.VIEW" />
                <data android:scheme="https" />
            </intent>
        </queries>
    </application>
</manifest>
```

**File:** `mobile/lib/core/config/app_config.dart`

**⚠️ API URL FIX:**

```dart
class AppConfig {
  // ❌ CURRENT (fails on real device):
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:8000/api/v1',
  );
  
  // ✅ FIXED:
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:8000/api/v1',  // Android emulator
  );
  
  static const String appName = 'PearlHub Pro';
  static const String packageName = 'lk.pearlhub.app';
}
```

---

## Play Store Readiness

### Current Status: ⚠️ 40% Ready

**✅ What's Complete:**
- [x] All screens implemented (15 screens)
- [x] All API methods working (30+ endpoints)
- [x] State management (Riverpod)
- [x] Navigation (GoRouter)
- [x] FCM notifications configured
- [x] Image caching
- [x] Error handling

**❌ What's Blocking:**
1. **Package Name** → `com.example.mobile` (auto-rejected)
2. **Permissions** → None declared (app won't function)
3. **Release Signing** → Using debug keystore (insecure)
4. **API URL** → localhost (fails on device)
5. **App Icon** → Need 512x512 PNG
6. **Screenshots** → Need 2-8 screenshots (phone + tablet)
7. **Privacy Policy** → Need live URL
8. **Store Listing** → Title, description, categories

### Steps to Production

**Phase 1: Configuration (2 hours)**
1. Change package name in `build.gradle.kts`
2. Add all permissions to `AndroidManifest.xml`
3. Update app label to "PearlHub Pro"
4. Fix API URL to use 10.0.2.2 for emulator
5. Add deep link for payment returns

**Phase 2: Signing (1 hour)**
```bash
cd mobile/android/app
keytool -genkey -v \
  -keystore pearlhub-release.jks \
  -storetype JKS \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -alias pearlhub
```

Create `android/key.properties`:
```
storePassword=SecurePassword123!
keyPassword=SecurePassword123!
keyAlias=pearlhub
storeFile=pearlhub-release.jks
```

**Phase 3: Assets (3 hours)**
1. Design app icon (512x512 PNG, no transparency)
2. Generate launcher icons for all densities (use flutter_launcher_icons package)
3. Create feature graphic (1024x500 PNG)
4. Take 2-8 screenshots (phone: 1080x1920, tablet: 1920x1200)

**Phase 4: Store Listing (2 hours)**
1. Write app title (max 30 chars): "PearlHub Pro - Services Marketplace"
2. Write short description (max 80 chars)
3. Write full description (max 4000 chars)
4. Select category: Shopping
5. Set content rating (via questionnaire)
6. Add privacy policy URL: https://pearlhub.lk/privacy
7. Upload screenshots

**Phase 5: Build & Test (2 hours)**
```bash
# Build production AAB
flutter build appbundle \
  --release \
  --dart-define=API_BASE_URL=https://api.pearlhub.lk/api/v1

# Test on 3 real devices:
# - Android 8 (low-end)
# - Android 12 (mid-range)
# - Android 14 (high-end)
```

**Phase 6: Submit (1 hour)**
1. Create Google Play Console account ($25 one-time fee)
2. Upload AAB
3. Fill all required forms
4. Submit for review (1-7 days)

**Total Estimated Time:** 11 hours

---

## Build Commands

### Development (Emulator)
```bash
# Run on Android emulator
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api/v1

# Run on iOS simulator (macOS only)
flutter run --dart-define=API_BASE_URL=http://localhost:8000/api/v1
```

### Development (Real Device)
```bash
# USB debugging enabled
flutter run --dart-define=API_BASE_URL=http://192.168.1.100:8000/api/v1
```

### Production
```bash
# Android APK (for testing, not Play Store)
flutter build apk \
  --release \
  --dart-define=API_BASE_URL=https://api.pearlhub.lk/api/v1

# Android App Bundle (for Play Store)
flutter build appbundle \
  --release \
  --dart-define=API_BASE_URL=https://api.pearlhub.lk/api/v1

# iOS (macOS only, needs Apple Developer account)
flutter build ipa \
  --release \
  --dart-define=API_BASE_URL=https://api.pearlhub.lk/api/v1
```

### Build Flavors (Future Enhancement)
```bash
# Development flavor
flutter run --flavor dev -t lib/main_dev.dart

# Staging flavor
flutter run --flavor staging -t lib/main_staging.dart

# Production flavor
flutter run --flavor production -t lib/main_production.dart
```

---

## Known Issues & Roadmap

### Known Limitations

1. **No Real-Time Chat** - Uses polling (5s interval) instead of WebSockets
2. **No Offline Mode** - Requires internet connection
3. **No Image Compression** - Uploads full-size images
4. **No Deep Linking** - Cannot open specific screens from push notifications yet
5. **No iOS Version** - Android only currently

### Performance Optimizations Needed

- [ ] Implement image compression before upload (reduce from 5MB to <500KB)
- [ ] Add pagination loading indicators (shimmer for "load more")
- [ ] Cache API responses (5-minute TTL for listings)
- [ ] Lazy load images (currently loads all in carousel)
- [ ] Debounce search input (currently 500ms, could be 300ms)

### Future Features (Phase 7-9)

**Phase 7: Enhanced Features**
- Real-time chat (Laravel WebSockets or Pusher)
- Push notification actions (reply, accept, reject from notification)
- Deep linking (open specific listing from notification/share)
- Social sharing (share listing to WhatsApp, Facebook)
- Offline mode (cache last loaded data)

**Phase 8: iOS Launch**
- Port to iOS (Xcode, Swift for platform-specific features)
- Apple login integration
- Apple Pay integration
- TestFlight beta testing
- App Store submission

**Phase 9: Advanced Features**
- Voice/video calls (for taxi support)
- AR preview (view furniture in your room)
- Dark mode theming
- Multi-language support (Sinhala, Tamil, English)
- Biometric authentication (fingerprint/face ID)

---

## Testing

### Manual Testing Checklist

**Pre-Release Testing:**
- [ ] Login/Register flow
- [ ] Browse listings (all categories)
- [ ] Search & filter listings
- [ ] View listing detail
- [ ] Create booking (test PayHere sandbox)
- [ ] Cancel booking
- [ ] View wallet balance
- [ ] Send message in chat
- [ ] Receive push notification
- [ ] Request taxi ride
- [ ] Upload KYC documents
- [ ] Update profile (name, avatar)
- [ ] Add/remove favorites
- [ ] Leave review

**Device Testing:**
- [ ] Android 5.0 (API 21) - Low-end device
- [ ] Android 8.0 (API 26) - Mid-range
- [ ] Android 12 (API 31) - High-end
- [ ] Android 14 (API 34) - Latest
- [ ] Tablet (10" screen)

**Network Testing:**
- [ ] WiFi (good connection)
- [ ] 4G/LTE (moderate connection)
- [ ] 3G (slow connection)
- [ ] Offline mode (graceful error handling)
- [ ] API timeout simulation

### Automated Testing (Future)

```bash
# Unit tests
flutter test

# Widget tests
flutter test test/widgets/

# Integration tests
flutter drive \
  --driver=test_driver/integration_test.dart \
  --target=integration_test/app_test.dart
```

---

## Maintenance Protocol

**For Development Team:**

1. **When adding a new API endpoint:**
   - Add method to `lib/core/network/api_client.dart`
   - Create/update model in `lib/core/models.dart`
   - Add provider to `lib/core/providers.dart`
   - Update this documentation

2. **When adding a new screen:**
   - Create in `lib/features/{feature}/`
   - Add route to `lib/core/router.dart`
   - Update navigation from relevant screens
   - Add to this documentation

3. **When changing dependencies:**
   - Update `pubspec.yaml`
   - Run `flutter pub get`
   - Test on both Android & iOS simulators
   - Update this documentation if breaking changes

4. **Before each release:**
   - Increment version in `pubspec.yaml` (e.g., 1.0.0+1 → 1.1.0+2)
   - Update `docs/CHANGELOG.md`
   - Test all critical flows manually
   - Build signed AAB and test on real device

---

**Next:** See `docs/WEB_APP.md` for web application documentation  
**Backend API:** See `docs/API_REFERENCE.md`  
**Deployment:** See `docs/deployment-contabo.md`
