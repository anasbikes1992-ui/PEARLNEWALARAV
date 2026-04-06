# PearlHub Pro - System Architecture Documentation

**Last Updated:** April 6, 2026  
**Version:** 1.0.0  
**Maintained By:** Senior Full Stack Development Team

---

## Table of Contents
1. [Executive Overview](#executive-overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Infrastructure](#infrastructure)
5. [Security Architecture](#security-architecture)
6. [Data Flow](#data-flow)
7. [Third-Party Integrations](#third-party-integrations)
8. [Scalability Considerations](#scalability-considerations)

---

## Executive Overview

**PearlHub Pro** is a comprehensive multi-service marketplace platform designed for the Sri Lankan market, enabling:
- Property rentals and sales
- Vehicle rentals
- Service marketplace (cleaning, repairs, consulting, etc.)
- Taxi/ride-hailing services
- Escrow-protected payments
- Real-time messaging
- Multi-role user management (Customers, Providers, Admins)

### Project Scope
- **Backend API:** Laravel 11 RESTful API with PostgreSQL
- **Web Application:** Next.js 16 with TypeScript, Server Components, TanStack Query
- **Mobile Application:** Flutter 3.11.3 (iOS & Android)
- **Database:** PostgreSQL 16+ (Supabase-ready)
- **Authentication:** Laravel Sanctum (SPA + API tokens)
- **Payment Gateway:** PayHere (Sri Lankan payment processor)
- **Maps:** Mapbox (Web), OpenStreetMap (Mobile)
- **Notifications:** Firebase Cloud Messaging (FCM)

---

## System Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
├──────────────────────────┬──────────────────────────────────────┤
│   Web Application        │     Mobile Application               │
│   (Next.js 16)           │     (Flutter 3.11.3)                 │
│   - React 19             │     - Riverpod State Mgmt            │
│   - TypeScript           │     - Dio HTTP Client                │
│   - Tailwind v4          │     - Flutter Secure Storage         │
│   - TanStack Query       │     - Firebase Messaging             │
└──────────────────────────┴──────────────────────────────────────┘
                              │
                              │ HTTPS/REST API
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                            │
│                     (Laravel 11 API)                             │
├─────────────────────────────────────────────────────────────────┤
│  Controllers:                                                    │
│  ├─ V1 API (25+ endpoints)                                      │
│  │  ├─ AuthController                                           │
│  │  ├─ ListingController                                        │
│  │  ├─ BookingController                                        │
│  │  ├─ ReviewController                                         │
│  │  ├─ FavoriteController                                       │
│  │  ├─ WalletController                                         │
│  │  ├─ ConversationController                                   │
│  │  ├─ MessageController                                        │
│  │  ├─ NotificationController                                   │
│  │  ├─ KycController                                            │
│  │  ├─ TaxiRideController                                       │
│  │  └─ ... (17 total)                                           │
│  │                                                               │
│  └─ Admin API (8 controllers)                                   │
│     ├─ AdminUserController                                      │
│     ├─ AdminListingController                                   │
│     ├─ AdminBookingController                                   │
│     ├─ AdminPaymentController                                   │
│     ├─ AdminCategoryController                                  │
│     ├─ AdminReportController                                    │
│     ├─ AdminPlatformController                                  │
│     └─ AdminPageController                                      │
│                                                                  │
│  Middleware:                                                     │
│  ├─ Sanctum Authentication                                      │
│  ├─ Role-based Access Control (Spatie Permissions)              │
│  ├─ Rate Limiting                                               │
│  └─ CORS                                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                  │
│                  (PostgreSQL 16+)                                │
├─────────────────────────────────────────────────────────────────┤
│  Core Tables:                                                    │
│  ├─ users (auth, profiles, roles)                               │
│  ├─ listings (properties, services, vehicles)                   │
│  ├─ bookings (reservations, status tracking)                    │
│  ├─ payments (PayHere transactions)                             │
│  ├─ escrow_holds (payment security)                             │
│  ├─ reviews (ratings, feedback)                                 │
│  ├─ wallets (provider earnings)                                 │
│  ├─ conversations + messages (chat system)                      │
│  ├─ notifications (FCM + in-app)                                │
│  ├─ taxi_rides (ride-hailing)                                   │
│  ├─ kyc_verifications (identity verification)                   │
│  └─ ... (25+ tables total)                                      │
│                                                                  │
│  Relationships: Fully normalized with foreign keys              │
│  Indexing: Strategic indexes on foreign keys, search fields     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  EXTERNAL SERVICES                               │
├─────────────────────────────────────────────────────────────────┤
│  ├─ Supabase (PostgreSQL hosting)                               │
│  ├─ PayHere (Payment Gateway)                                   │
│  ├─ Firebase (FCM Notifications)                                │
│  ├─ Mapbox (Web mapping)                                        │
│  ├─ OpenStreetMap (Mobile mapping)                              │
│  └─ Cloudflare/CDN (Asset delivery)                             │
└─────────────────────────────────────────────────────────────────┘
```

### Deployment Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    PRODUCTION STACK                           │
├──────────────────────────────────────────────────────────────┤
│  Contabo VPS (Recommended: 8GB RAM, 4 CPU, 200GB SSD)       │
│                                                               │
│  aaPanel (Server Management)                                 │
│  ├─ Nginx (Reverse Proxy + SSL)                             │
│  │  ├─ api.pearlhub.lk → Laravel Backend                    │
│  │  └─ pearlhub.lk → Next.js Web App                        │
│  │                                                            │
│  ├─ PHP 8.3 FPM                                              │
│  │  └─ Laravel 11 Application                                │
│  │                                                            │
│  ├─ Node.js 22 LTS                                           │
│  │  ├─ Next.js (PM2 process manager)                        │
│  │  └─ PM2 Ecosystem (auto-restart, logging)                │
│  │                                                            │
│  ├─ PostgreSQL 16 (Local or Supabase)                       │
│  │  ├─ Connection pooling (pgBouncer)                       │
│  │  └─ Daily automated backups                               │
│  │                                                            │
│  └─ SSL Certificates (Let's Encrypt)                         │
│     └─ Auto-renewal via Certbot                              │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                    MOBILE APP DISTRIBUTION                    │
├──────────────────────────────────────────────────────────────┤
│  ├─ Google Play Store (Android)                              │
│  │  └─ AAB (Android App Bundle) signed with release keystore │
│  │                                                            │
│  └─ Apple App Store (iOS) - Future Phase                     │
│     └─ IPA signed with Apple Distribution Certificate        │
└──────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Backend (Laravel 11)
```json
{
  "framework": "Laravel 11.x",
  "language": "PHP 8.3+",
  "database": "PostgreSQL 16+",
  "authentication": "Laravel Sanctum",
  "authorization": "Spatie Laravel Permission",
  "validation": "Form Request Validation",
  "api_format": "RESTful JSON",
  "email": "Laravel Mail (SMTP)",
  "queue": "Laravel Queue (database/Redis)",
  "storage": "Laravel Storage (local/S3)",
  "caching": "Redis (session + cache)"
}
```

**Key Packages:**
- `laravel/sanctum` - API authentication
- `spatie/laravel-permission` - Role & permission management
- `intervention/image` - Image processing
- `barryvdh/laravel-cors` - CORS handling
- `guzzlehttp/guzzle` - HTTP client (PayHere integration)

### Web Frontend (Next.js 16)
```json
{
  "framework": "Next.js 16.2.2",
  "language": "TypeScript 5.x",
  "react": "React 19.2.4",
  "styling": "Tailwind CSS v4",
  "state": "TanStack Query 5 + React Context",
  "validation": "Zod",
  "forms": "React Hook Form",
  "routing": "App Router (Next.js)",
  "i18n": "next-intl",
  "maps": "Mapbox GL JS",
  "charts": "Recharts"
}
```

**Key Features:**
- Server Components for improved performance
- Parallel routes for layouts
- Middleware for authentication
- Optimistic updates with TanStack Query
- Image optimization (next/image)

### Mobile App (Flutter)
```json
{
  "framework": "Flutter 3.11.3",
  "language": "Dart 3.11",
  "state_management": "Riverpod 2.6.1",
  "http_client": "Dio 5.9.0",
  "routing": "GoRouter 16.2.1",
  "local_storage": "Flutter Secure Storage 9.2.4",
  "notifications": "Firebase Messaging 16.0.2",
  "maps": "Flutter Map 8.2.1",
  "image_caching": "Cached Network Image 3.4.1",
  "ui_effects": "Shimmer 3.0.0",
  "time_formatting": "Timeago 3.7.0"
}
```

**Architecture Pattern:**
- **State Management:** Riverpod providers
- **API Layer:** Dio with interceptors
- **Models:** Dart classes with `fromJson` factories
- **Navigation:** GoRouter declarative routing
- **Local Storage:** Secure storage for tokens

---

## Infrastructure

### Development Environment
```bash
# Backend Requirements
- PHP 8.3+
- Composer 2.x
- PostgreSQL 16+
- Redis 7.x (optional for caching)

# Web Requirements
- Node.js 22 LTS
- pnpm 9.x (or npm/yarn)

# Mobile Requirements
- Flutter 3.11.3+
- Android Studio (for Android)
- Xcode 15+ (for iOS, macOS only)
```

### Production Hosting (Contabo VPS)
**Recommended Specs:**
- **RAM:** 8GB minimum (16GB for high traffic)
- **CPU:** 4 cores minimum
- **Storage:** 200GB SSD
- **Bandwidth:** Unmetered
- **OS:** Ubuntu 22.04 LTS

**Estimated Costs:**
- VPS: €12-20/month (Contabo)
- Domain: $12/year
- SSL: Free (Let's Encrypt)
- Supabase: Free tier (up to 500MB), then $25/month
- Firebase: Free tier (notifications)
- **Total:** ~€15-25/month (~$16-27/month)

---

## Security Architecture

### Authentication Flow

```
┌─────────────┐
│   Client    │
│ (Web/Mobile)│
└──────┬──────┘
       │
       │ 1. POST /api/v1/login
       │    { email, password }
       ▼
┌─────────────────────────┐
│  Laravel Sanctum        │
│  (AuthController)       │
│                         │
│  1. Validate credentials│
│  2. Create API token    │
│  3. Return token + user │
└──────┬──────────────────┘
       │
       │ 2. Response:
       │    { token: "abc123...", user: {...} }
       ▼
┌─────────────┐
│   Client    │
│  Stores token in:       │
│  - Web: httpOnly cookie │
│  - Mobile: Secure Store │
└──────┬──────┘
       │
       │ 3. All subsequent requests:
       │    Authorization: Bearer abc123...
       ▼
┌─────────────────────────┐
│  Protected Endpoints    │
│  (Sanctum Middleware)   │
│                         │
│  1. Verify token        │
│  2. Load user           │
│  3. Check permissions   │
└─────────────────────────┘
```

### Authorization (Role-Based Access Control)

**Role Hierarchy:**
1. **Admin** - Full system access
2. **Provider** - Can create listings, manage bookings, view wallet
3. **Customer** - Can browse, book services, leave reviews
4. **Driver** - Taxi service providers (special provider role)

**Permission Matrix:**

| Resource      | Admin | Provider | Customer | Driver |
|---------------|-------|----------|----------|--------|
| Users         | CRUD  | Read (self) | Read (self) | Read (self) |
| Listings      | CRUD  | CRUD (own) | Read | Read |
| Bookings      | CRUD  | RU (own) | CRUD (own) | RU (own) |
| Payments      | CRUD  | Read (own) | Read (own) | Read (own) |
| Reviews       | CRUD  | Read | CRUD (own) | Read |
| Wallets       | Read  | Read (own) | - | Read (own) |
| Categories    | CRUD  | Read | Read | Read |
| Site Pages    | CRUD  | Read | Read | Read |
| Platform Config | CRUD | - | - | - |
| Reports       | Read  | - | - | - |

**Security Best Practices Implemented:**
- ✅ Password hashing (bcrypt)
- ✅ Token expiration (configurable)
- ✅ Rate limiting on auth endpoints
- ✅ CORS configuration
- ✅ Input validation on all requests
- ✅ SQL injection prevention (Eloquent ORM)
- ✅ XSS prevention (input sanitization)
- ✅ CSRF protection (SPA mode)

---

## Data Flow

### Booking Flow Example

```
User browses listing → Selects dates → Creates booking
                                           │
                                           ▼
                                    Booking created
                                    (status: pending)
                                           │
                                           ▼
                                    PayHere payment page
                                           │
                    ┌──────────────────────┴──────────────────────┐
                    │                                              │
            ✅ Payment Success                              ❌ Payment Failed
                    │                                              │
                    ▼                                              ▼
          Webhook: /api/v1/payment/webhook           Booking updated
          1. Verify payment hash                     (status: cancelled)
          2. Update booking (status: confirmed)               │
          3. Create payment record                            │
          4. Hold funds in escrow                             │
          5. Notify provider (FCM)                            │
                    │                                              │
                    ▼                                              ▼
          Provider accepts/rejects                        User retries
                    │                                      or cancels
                    ├─ Accepts → Service delivered
                    │              │
                    │              ▼
                    │         User marks completed
                    │              │
                    │              ▼
                    │         Escrow released
                    │         Funds → Provider wallet
                    │              │
                    │              ▼
                    │         User leaves review
                    │
                    └─ Rejects → Booking cancelled
                                  │
                                  ▼
                            Escrow refunded to customer
```

### Message Flow (Real-time Chat)

```
User A sends message
       │
       ▼
POST /api/v1/conversations/{id}/messages
       │
       ▼
1. Create message record (DB)
2. Trigger FCM notification to User B
3. Return message to User A
       │
       ▼
User B receives FCM push
       │
       ▼
User B opens app/refreshes
       │
       ▼
GET /api/v1/conversations/{id}/messages
       │
       ▼
Messages displayed in chat UI
```

**Note:** This is polling-based. For true real-time, consider adding Laravel WebSockets or Pusher in future phase.

---

## Third-Party Integrations

### 1. PayHere (Payment Gateway)
**Purpose:** Process LKR payments for bookings  
**Authentication:** Merchant ID + Secret  
**Endpoints Used:**
- `POST https://www.payhere.lk/pay/checkout` - Initiate payment
- `POST /api/v1/payment/webhook` - Receive payment confirmation

**Hash Verification:**
```php
$hash = strtoupper(
    md5(
        $merchant_id . 
        $order_id . 
        $amount . 
        'LKR' . 
        strtoupper(md5($merchant_secret))
    )
);
```

### 2. Firebase Cloud Messaging (FCM)
**Purpose:** Push notifications to mobile apps  
**Configuration:** `firebase-config.json` in mobile app  
**Notification Types:**
- New booking received
- Booking confirmed/cancelled
- Payment received
- New message in conversation
- Wallet payout processed

### 3. Mapbox (Web) / OpenStreetMap (Mobile)
**Purpose:** Location-based features  
**Features:**
- Search listings by location
- Display listing on map
- Taxi ride tracking
- Distance calculations

**API Keys:**
- Web: Mapbox GL JS token (stored in `web/.env`)
- Mobile: OSM (no key required, free)

### 4. Supabase (Optional)
**Purpose:** Managed PostgreSQL hosting  
**Benefits:**
- Automatic backups
- Connection pooling
- Dashboard for DB management
- PostgREST API (not used currently)

**Configuration:**
```env
DB_HOST=db.xxxxxxxxxxxxx.supabase.co
DB_PORT=5432
DB_DATABASE=postgres
DB_USERNAME=postgres
DB_PASSWORD=your_password
```

---

## Scalability Considerations

### Current Capacity
- **Users:** Up to 10,000 concurrent users (8GB VPS)
- **Listings:** Unlimited (database constraint)
- **Bookings:** ~100,000/month before optimization needed
- **Messages:** Polling every 5s (not true real-time)

### Scaling Strategies (Future Phases)

**Phase 1 (Current - Single Server):**
```
Nginx → Laravel (PHP-FPM) → PostgreSQL
        Next.js (PM2)
```

**Phase 2 (Horizontal Scaling):**
```
Load Balancer (Nginx)
    ├─ App Server 1 (Laravel + Next.js)
    ├─ App Server 2 (Laravel + Next.js)
    └─ App Server 3 (Laravel + Next.js)
            │
            ▼
PostgreSQL Primary → Read Replicas
            │
            ▼
Redis Cluster (Cache + Sessions)
```

**Phase 3 (Microservices):**
```
API Gateway
    ├─ Auth Service (Laravel)
    ├─ Listing Service (Laravel)
    ├─ Booking Service (Laravel)
    ├─ Payment Service (Node.js)
    ├─ Messaging Service (Node.js + WebSockets)
    └─ Notification Service (Node.js)
            │
            ▼
Event Bus (RabbitMQ/Kafka)
            │
            ▼
Distributed Database (PostgreSQL + MongoDB)
```

### Performance Optimization Checklist

**Backend:**
- [ ] Enable OPcache (PHP opcode caching)
- [ ] Redis for session + cache storage
- [ ] Database query optimization (N+1 prevention)
- [ ] Eager loading for relationships
- [ ] API response caching (5-minute TTL for listings)
- [ ] Image optimization (WebP conversion)
- [ ] CDN for static assets

**Web:**
- [ ] Next.js image optimization (automatic)
- [ ] Server-side caching (Redis)
- [ ] Static page generation where possible
- [ ] Code splitting (automatic with App Router)
- [ ] Lazy loading for heavy components

**Mobile:**
- [ ] Image caching (cached_network_image)
- [ ] Pagination for lists (implemented)
- [ ] Debouncing for search inputs
- [ ] State persistence (Riverpod + Secure Storage)

---

## Change Log
**Maintained in:** `docs/CHANGELOG.md`

**Last Major Changes:**
- **2026-04-06:** Completed PostgreSQL migration from MySQL
- **2026-04-06:** Built all 8 admin controllers
- **2026-04-06:** Completed web UI (35+ pages)
- **2026-04-06:** Completed mobile app (15+ screens)
- **2026-04-06:** Created production deployment documentation

---

## Documentation Maintenance Protocol

**For Development Team:**

1. **When adding a new feature:**
   - Update `docs/API_REFERENCE.md` with new endpoints
   - Update `docs/CHANGELOG.md` with changes
   - Update this file if architecture changes

2. **When modifying database:**
   - Update `docs/DATABASE_SCHEMA.md` with new tables/columns
   - Document relationships and indexes

3. **When changing deployment:**
   - Update `docs/deployment-contabo.md` with new steps
   - Update infrastructure diagrams in this file

4. **Weekly:**
   - Review and update all `.md` files for accuracy
   - Archive outdated configuration examples

---

**Next:** See `docs/API_REFERENCE.md` for complete endpoint documentation.
