# PearlHub Pro - Development Guide

**Last Updated:** April 6, 2026  
**Version:** 1.0.0  
**Audience:** Frontend & Backend Developers

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Local Development](#local-development)
4. [Testing Procedures](#testing-procedures)
5. [Git Workflow](#git-workflow)
6. [Deployment](#deployment)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

| Tool | Version | Purpose |
|------|---------|---------|
| PHP | 8.3+ | Laravel backend |
| Composer | 2.7+ | PHP package manager |
| Node.js | 22+ | Next.js web app |
| npm/pnpm | Latest | JavaScript package manager |
| Flutter | 3.11.3 | Mobile app development |
| Dart SDK | 3.0+ | Flutter dependency |
| PostgreSQL | 16+ | Database |
| Git | 2.40+ | Version control |

**Recommended IDE:**
- **Backend:** PhpStorm or VS Code with PHP Intelephense
- **Web:** VS Code with Next.js, Tailwind CSS IntelliSense extensions
- **Mobile:** VS Code with Flutter/Dart extensions or Android Studio

---

## Environment Setup

### 1. Backend Setup (Laravel API)

**Clone Repository:**
```bash
cd d:/Peal\ New\ Larav
git clone <repo-url> .
```

**Install PHP Dependencies:**
```bash
composer install
```

**Environment Configuration:**
```bash
cp .env.example .env
```

**Edit `.env` file:**
```env
APP_NAME="PearlHub Pro"
APP_ENV=local
APP_KEY=base64:...  # Generated in next step
APP_DEBUG=true
APP_URL=http://localhost:8000

# PostgreSQL (Supabase)
DB_CONNECTION=pgsql
DB_HOST=db.xxxxxxxxxx.supabase.co
DB_PORT=5432
DB_DATABASE=postgres
DB_USERNAME=postgres
DB_PASSWORD=your-supabase-password

# Session & Cache
SESSION_DRIVER=file
CACHE_DRIVER=file  # Use redis in production

# Mail (for email verification)
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@pearlhub.lk
MAIL_FROM_NAME="${APP_NAME}"

# PayHere (Sri Lanka payment gateway)
PAYHERE_MERCHANT_ID=1223807
PAYHERE_MERCHANT_SECRET=your-merchant-secret
PAYHERE_SANDBOX=true  # false for production

# Sanctum (API authentication)
SANCTUM_STATEFUL_DOMAINS=localhost:3000,127.0.0.1:3000,pearlhub.lk

# CORS
SESSION_DOMAIN=localhost
FRONTEND_URL=http://localhost:3000
MOBILE_APP_URL=pearlhub://
```

**Generate Application Key:**
```bash
php artisan key:generate
```

**Run Migrations:**
```bash
php artisan migrate
```

**Seed Database:**
```bash
php artisan db:seed  # Run all seeders (categories, roles, permissions)
php artisan db:seed --class=UserSeeder  # Optional: Create test users
```

**Create Storage Link:**
```bash
php artisan storage:link  # Link storage/app/public to public/storage
```

**Start Development Server:**
```bash
php artisan serve  # Runs on http://localhost:8000
```

**Test API:**
```bash
curl http://localhost:8000/api/v1/health
# Expected: {"status":"ok","timestamp":"2026-04-06T10:30:00Z"}
```

---

### 2. Web Setup (Next.js)

**Navigate to Web Directory:**
```bash
cd web
```

**Install Dependencies:**
```bash
npm install
# or
pnpm install
```

**Environment Configuration:**
```bash
cp .env.example .env.local
```

**Edit `.env.local` file:**
```env
# API URL
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Mapbox (for location picker)
NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ1IjoicGVhcmxodWIiLCJhIjoiY2x4...

# App Info
NEXT_PUBLIC_APP_NAME="PearlHub Pro"
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Google Analytics (optional)
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

**Start Development Server:**
```bash
npm run dev  # Runs on http://localhost:3000
```

**Test Web App:**
- Open browser: `http://localhost:3000`
- Should see homepage with search bar and categories
- Test login at: `http://localhost:3000/login`

---

### 3. Mobile Setup (Flutter)

**Navigate to Mobile Directory:**
```bash
cd mobile
```

**Install Flutter Dependencies:**
```bash
flutter pub get
```

**Configuration:**

**Edit `lib/config/app_config.dart`:**
```dart
class AppConfig {
  // For Android Emulator (localhost is not accessible)
  static const String apiBaseUrl = 'http://10.0.2.2:8000/api/v1';
  
  // For physical device (use your computer's IP)
  // static const String apiBaseUrl = 'http://192.168.1.100:8000/api/v1';
  
  // Production
  // static const String apiBaseUrl = 'https://api.pearlhub.lk/api/v1';
  
  static const String appName = 'PearlHub Pro';
  static const String packageName = 'lk.pearlhub.app';  // Update this!
}
```

**Android SDK Setup:**

1. Download Android Studio from https://developer.android.com/studio
2. Install Android SDK through Android Studio SDK Manager
3. Set environment variables:
   ```bash
   # Windows (PowerShell)
   [System.Environment]::SetEnvironmentVariable('ANDROID_HOME', 'C:\Users\YourName\AppData\Local\Android\Sdk', 'User')
   
   # macOS/Linux (add to ~/.bashrc or ~/.zshrc)
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools
   ```
4. Accept Android licenses:
   ```bash
   flutter doctor --android-licenses
   ```

**Create Android Emulator:**
```bash
# List available device definitions
avdmanager list device

# Create AVD (Android Virtual Device)
avdmanager create avd -n Pixel_7_API_34 -k "system-images;android-34;google_apis;x86_64" -d pixel_7

# Or create via Android Studio: Tools > Device Manager > Create Device
```

**Run Flutter App:**
```bash
# List connected devices/emulators
flutter devices

# Run on emulator
flutter run

# Run on specific device
flutter run -d emulator-5554
```

**Hot Reload:**
- Press `r` in terminal for hot reload
- Press `R` for hot restart
- Press `q` to quit

**Test Mobile App:**
1. Emulator should launch with splash screen
2. Navigate to Login screen
3. Test API connection with test credentials:
   - Email: `customer@test.com`
   - Password: `password`

---

## Local Development

### Development Workflow

**1. Daily Workflow**
```bash
# Backend
cd backend
git pull origin develop
php artisan migrate  # If new migrations
php artisan serve

# Web
cd web
git pull origin develop
npm install  # If new dependencies
npm run dev

# Mobile
cd mobile
git pull origin develop
flutter pub get  # If new dependencies
flutter run
```

**2. Creating a New Feature**

**Step 1: Create Feature Branch**
```bash
git checkout develop
git pull origin develop
git checkout -b feature/add-notifications
```

**Step 2: Backend API (if needed)**
```bash
# Create model + migration
php artisan make:model Notification -m

# Edit migration file in database/migrations/
# Add columns (id, user_id, type, title, message, is_read, created_at)

# Run migration
php artisan migrate

# Create controller
php artisan make:controller Api/V1/NotificationController --api

# Add routes in routes/api.php
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
});

# Implement controller methods
# Write tests (see Testing section)
php artisan test --filter=NotificationTest
```

**Step 3: Web Frontend (if needed)**
```bash
cd web

# Create API service (lib/api/notifications.ts)
export const notificationsApi = {
  getAll: () => api.get('/notifications'),
  markAsRead: (id: number) => api.patch(`/notifications/${id}/read`),
};

# Create custom hook (lib/hooks/useNotifications.ts)
export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getAll(),
  });
}

# Create NotificationBell component (components/NotificationBell.tsx)
# Add to Header component
# Test in browser
```

**Step 4: Mobile App (if needed)**
```bash
cd mobile

# Create data model (lib/models/notification.dart)
class Notification {
  final int id;
  final String title;
  final String message;
  final bool isRead;
  
  Notification({required this.id, required this.title, required this.message, required this.isRead});
  
  factory Notification.fromJson(Map<String, dynamic> json) => Notification(
    id: json['id'],
    title: json['title'],
    message: json['message'],
    isRead: json['is_read'] ?? false,
  );
}

# Create API service (lib/services/notification_service.dart)
class NotificationService extends ApiService {
  Future<List<Notification>> getNotifications() async {
    final response = await get('/notifications');
    return (response.data as List).map((e) => Notification.fromJson(e)).toList();
  }
}

# Create NotificationProvider (lib/providers/notification_provider.dart)
# Create NotificationScreen (lib/screens/notifications_screen.dart)
# Add route to app router
# Test in emulator
```

**Step 5: Commit & Push**
```bash
git add .
git commit -m "feat: add real-time notifications"
git push origin feature/add-notifications
```

**Step 6: Create Pull Request**
- Go to GitHub/GitLab
- Create PR from `feature/add-notifications` → `develop`
- Fill PR template (see Git Workflow section)
- Request 2 reviewers
- Wait for approval and CI/CD checks

---

### Code Standards

**Backend (Laravel):**
```php
// Use type hints
public function store(StoreListingRequest $request): JsonResponse

// Use eloquent relationships
$listing->bookings()->where('status', 'confirmed')->get();

// Use resource classes for API responses
return ListingResource::collection($listings);

// Validate in Form Requests (not in controller)
php artisan make:request StoreListingRequest
```

**Web (Next.js/TypeScript):**
```typescript
// Use TypeScript interfaces
interface Listing {
  id: number;
  title: string;
  price: number;
}

// Use function components with hooks
export function ListingCard({ listing }: { listing: Listing }) {
  const { data } = useListing(listing.id);
  return <div>{data?.title}</div>;
}

// Use TanStack Query for data fetching
const { data, isLoading } = useQuery({
  queryKey: ['listings'],
  queryFn: () => listingsApi.getAll(),
});
```

**Mobile (Flutter/Dart):**
```dart
// Use final for immutability
final String title;

// Use named parameters
Widget build({required BuildContext context, required String title})

// Use async/await for API calls
Future<List<Listing>> fetchListings() async {
  final response = await dio.get('/listings');
  return (response.data as List).map((e) => Listing.fromJson(e)).toList();
}
```

---

## Testing Procedures

### Backend Testing (PHPUnit)

**Running Tests:**
```bash
# Run all tests
php artisan test

# Run specific test file
php artisan test --filter=ListingTest

# Run with coverage
php artisan test --coverage

# Run with parallel execution (faster)
php artisan test --parallel
```

**Writing Feature Tests:**
```php
// tests/Feature/ListingTest.php
public function test_user_can_create_listing()
{
    $user = User::factory()->create(['role' => 'provider']);
    
    $response = $this->actingAs($user)->postJson('/api/v1/listings', [
        'title' => 'Test Listing',
        'description' => 'Test description',
        'category_id' => 1,
        'price' => 5000,
    ]);
    
    $response->assertStatus(201)
             ->assertJsonStructure(['data' => ['id', 'title', 'price']]);
             
    $this->assertDatabaseHas('listings', ['title' => 'Test Listing']);
}
```

**Writing Unit Tests:**
```php
// tests/Unit/WalletTest.php
public function test_wallet_calculates_available_balance()
{
    $wallet = new Wallet([
        'balance_available' => 10000.00,
        'balance_pending' => 5000.00,
    ]);
    
    $this->assertEquals(15000.00, $wallet->total_balance);
}
```

---

### Web Testing (Jest + React Testing Library)

**Running Tests:**
```bash
cd web

# Run all tests
npm test

# Run specific test file
npm test -- ListingCard.test.tsx

# Run with coverage
npm test -- --coverage
```

**Writing Component Tests:**
```typescript
// components/__tests__/ListingCard.test.tsx
import { render, screen } from '@testing-library/react';
import { ListingCard } from '../ListingCard';

test('renders listing title and price', () => {
  const listing = { id: 1, title: 'Test Listing', price: 5000 };
  
  render(<ListingCard listing={listing} />);
  
  expect(screen.getByText('Test Listing')).toBeInTheDocument();
  expect(screen.getByText('LKR 5,000')).toBeInTheDocument();
});
```

**Writing Integration Tests:**
```typescript
// app/__tests__/login.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '../(public)/login/page';

test('user can login successfully', async () => {
  render(<LoginPage />);
  
  await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
  await userEvent.type(screen.getByLabelText(/password/i), 'password');
  await userEvent.click(screen.getByRole('button', { name: /login/i }));
  
  await waitFor(() => {
    expect(window.location.pathname).toBe('/dashboard');
  });
});
```

---

### Mobile Testing (Flutter)

**Running Tests:**
```bash
cd mobile

# Run unit + widget tests
flutter test

# Run integration tests
flutter drive --target=test_driver/app.test.dart

# Run with coverage
flutter test --coverage
```

**Writing Widget Tests:**
```dart
// test/widgets/listing_card_test.dart
void main() {
  testWidgets('ListingCard displays title and price', (WidgetTester tester) async {
    final listing = Listing(id: 1, title: 'Test Listing', price: 5000);
    
    await tester.pumpWidget(MaterialApp(
      home: ListingCard(listing: listing),
    ));
    
    expect(find.text('Test Listing'), findsOneWidget);
    expect(find.text('LKR 5,000'), findsOneWidget);
  });
}
```

**Writing Integration Tests:**
```dart
// integration_test/login_test.dart
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  
  testWidgets('User can login', (WidgetTester tester) async {
    await tester.pumpWidget(MyApp());
    
    await tester.enterText(find.byKey(Key('email_field')), 'test@example.com');
    await tester.enterText(find.byKey(Key('password_field')), 'password');
    await tester.tap(find.byKey(Key('login_button')));
    
    await tester.pumpAndSettle();
    
    expect(find.text('Dashboard'), findsOneWidget);
  });
}
```

---

### Manual Testing Checklist

**Before Each PR:**
- [ ] API endpoints return correct data and status codes
- [ ] Web pages load without console errors
- [ ] Mobile app runs on emulator without crashes
- [ ] Authentication (login, logout, token refresh) works
- [ ] Create/Edit forms validate inputs and show errors
- [ ] Responsive design works on mobile (375px), tablet (768px), desktop (1440px)
- [ ] Images upload and display correctly
- [ ] Payment flow completes successfully (PayHere sandbox)
- [ ] Notifications appear and mark as read
- [ ] Messages send and receive in real-time (or with polling)
- [ ] Admin actions (approve/reject listings, manage users) work
- [ ] No sensitive data logged to console (API keys, passwords, tokens)
- [ ] Browser console has no errors or warnings
- [ ] Mobile app passes `flutter analyze` with no issues
- [ ] All tests pass (`php artisan test`, `npm test`, `flutter test`)

---

## Git Workflow

### Branch Strategy

```
main (production)
  ↑
develop (staging)
  ↑
feature/add-notifications
feature/improve-search
bugfix/payment-webhook
hotfix/security-patch
```

**Branch Naming:**
- `feature/short-description` - New features
- `bugfix/short-description` - Bug fixes
- `hotfix/short-description` - Urgent production fixes
- `refactor/short-description` - Code improvements
- `docs/short-description` - Documentation updates

---

### Commit Messages

**Format:** Conventional Commits
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `refactor:` Code refactoring (no functionality change)
- `perf:` Performance improvements
- `test:` Adding or updating tests
- `chore:` Build/tooling changes

**Examples:**
```bash
feat(auth): add Google OAuth login

Implement Google OAuth 2.0 authentication using Laravel Socialite.
Users can now login with their Google account.

Closes #45

---

fix(payment): handle PayHere webhook timeout

PayHere webhooks were timing out after 30 seconds. Increased timeout
to 60 seconds and added retry logic.

---

refactor(listings): extract search logic to service class

Moved complex search filtering from controller to ListingSearchService
for better testability and separation of concerns.
```

---

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] New feature
- [ ] Bug fix
- [ ] Refactoring
- [ ] Documentation
- [ ] Performance improvement

## Related Issue
Closes #123

## Testing Steps
1. Navigate to `/listings`
2. Click "Create Listing"
3. Fill form and submit
4. Verify listing appears in database

## Screenshots (if UI changes)
![screenshot](url)

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-reviewed code
- [ ] Added comments for complex logic
- [ ] Updated documentation
- [ ] Added tests (unit, integration, or e2e)
- [ ] All tests pass locally
- [ ] No console errors or warnings
- [ ] Responsive design tested (mobile, tablet, desktop)
- [ ] Database migrations run successfully
- [ ] No merge conflicts with develop branch
```

---

### Code Review Guidelines

**For Reviewers:**
- Max 400 lines per PR (split large PRs into smaller chunks)
- Review within 24 hours
- Check for:
  - Code follows style guide (PSR-12 for PHP, ESLint for TypeScript, Dart style guide)
  - No hardcoded credentials or API keys
  - Proper error handling
  - Database queries are optimized (no N+1)
  - UI is responsive
  - Tests cover new functionality
  - Documentation is updated
- Leave inline comments with suggestions
- Use "Request Changes" for blocking issues, "Approve" for minor suggestions

**For Authors:**
- Respond to all review comments
- Update code or explain reasoning
- Re-request review after changes
- Don't merge your own PR (require 2 approvals)

---

### Merge Strategy

**Feature Branches:**
```bash
# Squash and merge (keeps develop history clean)
git checkout develop
git merge --squash feature/add-notifications
git commit -m "feat: add real-time notifications"
git push origin develop
```

**Release Branches:**
```bash
# Merge commit (preserves full history)
git checkout main
git merge --no-ff release/v1.2.0
git tag -a v1.2.0 -m "Release version 1.2.0"
git push origin main --tags
```

---

## Deployment

### Backend Deployment (Contabo VPS)

**1. SSH into Server:**
```bash
ssh root@<server-ip>
# Or use aaPanel File Manager GUI
```

**2. Navigate to Project:**
```bash
cd /www/wwwroot/api.pearlhub.lk
```

**3. Deploy New Version:**
```bash
# Pull latest code
git pull origin main

# Install/update dependencies
composer install --no-dev --optimize-autoloader

# Run migrations
php artisan migrate --force  # --force skips confirmation in production

# Clear and cache config
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Restart PHP-FPM
sudo systemctl restart php8.3-fpm

# Or restart via aaPanel GUI
```

**4. Verify Deployment:**
```bash
curl https://api.pearlhub.lk/api/v1/health
# Expected: {"status":"ok","timestamp":"..."}
```

---

### Web Deployment (Vercel - Recommended)

**Automatic Deployment:**
1. Push to `main` branch
2. Vercel auto-detects changes and deploys
3. Deployment URL: https://pearlhub.lk
4. Preview URL for PRs: https://pearlhub-pr-123.vercel.app

**Manual Deployment:**
```bash
cd web
vercel --prod  # Deploy to production
```

**Environment Variables:**
Set in Vercel Dashboard → Settings → Environment Variables:
```
NEXT_PUBLIC_API_URL=https://api.pearlhub.lk/api/v1
NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ1IjoicGVhcmxodWIi...
NEXT_PUBLIC_APP_URL=https://pearlhub.lk
```

---

### Web Deployment (aaPanel Self-Hosted - Alternative)

**1. SSH into Server:**
```bash
ssh root@<server-ip>
```

**2. Navigate to Project:**
```bash
cd /www/wwwroot/pearlhub.lk/web
```

**3. Deploy:**
```bash
git pull origin main
npm install
npm run build
pm2 restart pearlhub-web  # Or pm2 reload pearlhub-web for zero-downtime
```

**PM2 Ecosystem Config:**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'pearlhub-web',
    script: 'node_modules/.bin/next',
    args: 'start',
    instances: 2,  // Cluster mode (2 instances)
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      NEXT_PUBLIC_API_URL: 'https://api.pearlhub.lk/api/v1',
    }
  }]
};
```

**Nginx Config:**
```nginx
server {
    listen 80;
    server_name pearlhub.lk www.pearlhub.lk;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

---

### Mobile Deployment (Google Play Store)

**1. Update Version:**
```yaml
# pubspec.yaml
version: 1.0.1+2  # 1.0.1 is versionName, 2 is versionCode
```

**2. Update API URL:**
```dart
// lib/config/app_config.dart
static const String apiBaseUrl = 'https://api.pearlhub.lk/api/v1';
```

**3. Build Release AAB:**
```bash
flutter build appbundle --release
```

**4. Upload to Play Store:**
1. Go to Google Play Console: https://play.google.com/console
2. Select PearlHub Pro app
3. Navigate to Release → Production → Create new release
4. Upload `build/app/outputs/bundle/release/app-release.aab`
5. Add release notes:
   ```
   Version 1.0.1
   - Bug fixes and performance improvements
   - New notification center
   - Improved search functionality
   ```
6. Review and roll out to 100% of users
7. Wait 1-7 days for review

**5. Monitor Crashes:**
- Firebase Crashlytics: https://console.firebase.google.com
- Play Console → Quality → Crashes & ANRs

---

### Database Migration Strategy

**Staging (Before Production):**
```bash
# Test on staging database first
php artisan migrate --database=staging

# If successful, proceed to production
```

**Production:**
```bash
# Backup database
pg_dump -h db.xxxxxxxxxx.supabase.co -U postgres -d postgres > backup_$(date +%Y%m%d_%H%M%S).sql

# Run migration
php artisan migrate --force

# If migration fails, rollback
php artisan migrate:rollback --step=1

# Restore from backup (if needed)
psql -h db.xxxxxxxxxx.supabase.co -U postgres -d postgres < backup_20260406_103000.sql
```

---

## Troubleshooting

### Common Backend Issues

**1. Database Connection Error**
```
SQLSTATE[08006] [7] connection to server failed
```

**Solutions:**
- Check `.env` file: `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`
- Verify PostgreSQL service is running: `sudo systemctl status postgresql`
- Check firewall rules: `sudo ufw allow 5432/tcp`
- Test connection: `psql -h <host> -U <user> -d <db>`
- Check Supabase pooler status (if using Supabase)

---

**2. CORS Error**
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solutions:**
```php
// config/cors.php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:3000')],
'supports_credentials' => true,
```

```env
# .env
FRONTEND_URL=http://localhost:3000
SANCTUM_STATEFUL_DOMAINS=localhost:3000
```

---

**3. Token Authentication Not Working**
```
{"message":"Unauthenticated"}
```

**Solutions:**
- Check `SESSION_DOMAIN` in `.env`: `SESSION_DOMAIN=localhost` (no port)
- Verify cookie is being set: Check browser DevTools → Application → Cookies
- Ensure `withCredentials: true` in Axios config
- Check token expiration: Sanctum tokens expire after 2 weeks by default
- Force logout and login again to get fresh token

---

**4. File Upload Failing**
```
The file size exceeds the maximum allowed
```

**Solutions:**
```php
// php.ini
upload_max_filesize = 10M
post_max_size = 10M
```

```bash
# Restart PHP-FPM
sudo systemctl restart php8.3-fpm
```

**Laravel config:**
```php
// config/filesystems.php
'local' => [
    'driver' => 'local',
    'root' => storage_path('app/public'),
    'url' => env('APP_URL').'/storage',
    'visibility' => 'public',
],
```

---

### Common Web Issues

**1. API Request Failing (localhost vs 127.0.0.1)**
```
TypeError: Failed to fetch
```

**Solutions:**
- Use `localhost` consistently in both backend and frontend
- Or use `127.0.0.1` consistently
- Don't mix: Backend on `localhost:8000`, Frontend calling `127.0.0.1:8000` will cause issues

---

**2. Environment Variables Not Loading**
```
NEXT_PUBLIC_API_URL is undefined
```

**Solutions:**
- Restart dev server after changing `.env.local`
- Prefix public variables with `NEXT_PUBLIC_`
- Don't commit `.env.local` to git (use `.env.example` instead)

---

**3. Hydration Mismatch Error**
```
Warning: Expected server HTML to contain a matching <div>
```

**Solutions:**
- Avoid using `Date.now()` or `Math.random()` directly in JSX (server and client will differ)
- Use `useEffect` for client-only code:
  ```typescript
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  ```

---

### Common Mobile Issues

**1. Android Emulator Not Detecting localhost**
```
DioException: Connection refused
```

**Solutions:**
- Use `10.0.2.2` instead of `localhost` in emulator:
  ```dart
  static const String apiBaseUrl = 'http://10.0.2.2:8000/api/v1';
  ```
- For physical device, use computer's local IP:
  ```dart
  static const String apiBaseUrl = 'http://192.168.1.100:8000/api/v1';
  ```
- Ensure backend is running on `0.0.0.0` (not just `127.0.0.1`):
  ```bash
  php artisan serve --host=0.0.0.0
  ```

---

**2. Build Failed: SDK Not Found**
```
ERROR: ANDROID_HOME is not set
```

**Solutions:**
```bash
# Windows (PowerShell as Admin)
[System.Environment]::SetEnvironmentVariable('ANDROID_HOME', 'C:\Users\YourName\AppData\Local\Android\Sdk', 'Machine')

# Restart terminal and verify
echo $env:ANDROID_HOME

# Accept licenses
flutter doctor --android-licenses
```

---

**3. Package Name Conflict**
```
Error: Package name 'com.example.mobile' is not allowed
```

**Solutions:**
1. Update in `android/app/build.gradle.kts`:
   ```kotlin
   android {
       namespace = "lk.pearlhub.app"
       defaultConfig {
           applicationId = "lk.pearlhub.app"
       }
   }
   ```

2. Rename package folders:
   ```
   android/app/src/main/kotlin/com/example/mobile/
   →
   android/app/src/main/kotlin/lk/pearlhub/app/
   ```

3. Update `MainActivity.kt`:
   ```kotlin
   package lk.pearlhub.app
   ```

4. Clean and rebuild:
   ```bash
   flutter clean
   flutter pub get
   flutter build apk
   ```

---

### Cache Clearing Commands

**Backend:**
```bash
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear
composer dump-autoload
```

**Web:**
```bash
rm -rf .next
npm cache clean --force
npm install
```

**Mobile:**
```bash
flutter clean
flutter pub get
```

---

**Next:** See `docs/API_REFERENCE.md` for API endpoints  
**Database Schema:** See `docs/DATABASE_SCHEMA.md`  
**Deployment Details:** See `docs/deployment-contabo.md`
