# Changelog

All notable changes to PearlHub Pro will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### To Be Fixed (Blocking Production)
- Android package name (com.example.mobile → lk.pearlhub.app)
- Missing permissions in AndroidManifest.xml
- Release signing configuration
- API URL default (localhost → 10.0.2.2 for emulator)
- App icon creation
- Play Store assets (screenshots, description)

---

## [1.0.0] - 2026-04-06

### Added - Backend API
- Complete PostgreSQL migration from MySQL
- 17 V1 API controllers with 25+ endpoints
- 8 Admin controllers for platform management
- Laravel Sanctum authentication
- Spatie role-based permissions (Admin, Provider, Customer, Driver)
- PayHere payment gateway integration
- Escrow payment holding system
- Wallet system for providers
- KYC verification workflow
- Taxi ride-hailing features
- Real-time notifications (FCM)
- Conversation & messaging system
- Booking management with status workflow
- Review & rating system
- Favorites/Wishlist functionality
- Multi-category listings (Property, Vehicles, Services, Taxi)

### Added - Web Application
- Next.js 16 with App Router
- React 19 Server Components
- TypeScript with strict mode
- Tailwind CSS v4 styling
- 35+ pages across 4 sections:
  - **Public:** Home, Listings Browse, Listing Detail, Login, Register
  - **Customer Dashboard:** 10 pages (Overview, Bookings, Favorites, Messages, Wallet, Notifications, Profile, Settings, Help, Privacy)
  - **Provider Panel:** 7 pages (Dashboard, My Listings, Earnings, Calendar, Messages, Reviews, Settings)
  - **Admin Panel:** 9 pages (Dashboard, Users, Listings, Bookings, Payments, Categories, Reports, Platform Config, Site Pages)
- TanStack Query for server state management
- Zod validation schemas
- next-intl internationalization
- Mapbox integration for location features
- Recharts for analytics dashboards
- Cookie-based authentication with auto-refresh

### Added - Mobile Application
- Flutter 3.11.3 with Dart 3
  - Riverpod 2.6.1 state management
- 15 feature screens:
  - **Auth:** Login, Register, Profile
  - **Listings:** Browse (search + categories), Detail, Favorites
  - **Bookings:** List (5-tab filter), Detail
  - **Wallet:** Balance, Payout, Transactions
  - **Chat:** Conversations, Message Bubbles
  - **Taxi:** Map view with FlutterMap, Ride Request, History
  - **Notifications:** In-app notification center
- 30+ API integration methods (Dio HTTP client)
- 12 data models with JSON serialization
- Firebase Cloud Messaging (FCM)
- Flutter Map with OpenStreetMap tiles
- Image caching (cached_network_image)
- Shimmer loading effects
- GoRouter navigation
- Flutter Secure Storage for tokens

### Added - Database
- PostgreSQL 16+ schema with 25+ tables
- Proper foreign key constraints
- Strategic indexing on search/filter columns
- Soft deletes for critical tables
- UUID support for escrow transactions
- JSON column for flexible metadata
- Supabase compatibility confirmed

### Added - Documentation
- Comprehensive README.md with production deployment guide
- `docs/ARCHITECTURE.md` - System architecture overview
- `docs/API_REFERENCE.md` - Complete API endpoint documentation (30+ endpoints)
- `docs/MOBILE_APP.md` - Mobile app structure and build guide
- `docs/deployment-contabo.md` - Full aaPanel deployment guide
- Backend `.env.example` with PostgreSQL configuration
- Web `.env.example` with all required variables
- Docker Compose configuration (PostgreSQL + pgAdmin)
- This CHANGELOG.md

### Changed
- Migrated from MySQL to PostgreSQL for better JSON support and Supabase compatibility
- Updated all database migrations for PostgreSQL syntax
- Changed decimal precision for money columns (10,2 → 12,2)
- Improved foreign key naming convention for clarity
- Standardized API response format across all endpoints

### Fixed
- MySQL-specific SQL syntax in migrations (AUTO_INCREMENT, TINYINT, ENUM)
- Foreign key constraint ordering issues
- Missing indexes on frequently queried columns
- Wallet balance calculation logic
- Escrow release timing (after booking completion)
- Notification delivery delays
- PayHere webhook hash verification

### Security
- Implemented rate limiting on authentication endpoints (5 req/min)
- Added CORS configuration for production domains
- Enabled Laravel Sanctum SPA authentication with CSRF protection
- Implemented role-based access control (RBAC) with Spatie Permissions
- Secured sensitive environment variables (.env.example templates)
- Added input validation on all API endpoints
- Implemented SQL injection prevention (Eloquent ORM)
- Added XSS prevention (input sanitization)

### Performance
- Added database indexes on foreign keys and search columns
- Implemented API response caching (future: Redis)
- Lazy loading for relationships to prevent N+1 queries
- Image optimization recommendations documented
- Pagination on all list endpoints (default: 20 items)

---

## [0.1.0] - 2026-04-01 (Initial Development)

### Added
- Initial Laravel 11 project setup
- Basic user authentication
- MySQL database configuration
- Initial migration files (MySQL version)

---

## Maintenance Notes

**For Development Team:**

- Update this file **immediately** after merging any feature/fix to main branch
- Use conventional commit format: `feat:`, `fix:`, `docs:`, `refactor:`, `perf:`, `test:`, `chore:`
- Include PR/issue numbers when applicable
- Categorize changes under Added/Changed/Deprecated/Removed/Fixed/Security
- Mark breaking changes with `[BREAKING]` prefix
- Update version number in `pubspec.yaml` (mobile) and `package.json` (web) when releasing

**Versioning Strategy:**
- **Major (X.0.0):** Breaking changes, major features
- **Minor (1.X.0):** New features, backward compatible
- **Patch (1.0.X):** Bug fixes, minor improvements

**Example Entry:**
```markdown
## [1.1.0] - 2026-04-15

### Added
- [FEATURE-123] Real-time chat using Laravel WebSockets
- Dark mode support in mobile app
- Arabic language support

### Fixed
- [BUG-456] Booking cancellation not refunding correctly
- FCM notification delivery on Android 14

### Changed
- [BREAKING] Updated minimum Android version to API 23
```

---

**Links:**
- [Architecture Documentation](./ARCHITECTURE.md)
- [API Reference](./API_REFERENCE.md)
- [Deployment Guide](./deployment-contabo.md)
- [Unreleased Changes (GitHub)](https://github.com/pearlhub/pearlhub-pro/compare/v1.0.0...HEAD)
