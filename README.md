# PearlHub Pro - Multi-Service Marketplace Platform

> **Production-Ready**: Laravel Backend + Next.js Web + Flutter Mobile

A comprehensive multi-service marketplace platform connecting service providers and customers across Sri Lanka. Built with modern tech stack and deployed on Coolify + Vercel infrastructure.

## 🚀 Quick Start

### Prerequisites
- PHP 8.3+
- Node.js 20+
- PostgreSQL 16+ (Supabase)
- Flutter 3.11.3+

### Environment Setup

1. **Backend (Laravel)**
```bash
cd backend
cp .env.example .env
# Update .env with your Supabase database password
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve
```

2. **Web (Next.js)**
```bash
cd web
cp .env.example .env.local
# Environment variables already configured
npm install
npm run dev
```

3. **Mobile (Flutter)**
```bash
cd mobile
flutter pub get
# API URL already configured in lib/core/config/app_config.dart
flutter run
```

---

## 📦 Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Backend API | Laravel (PHP) | 10.x / PHP 8.3 |
| Web Frontend | Next.js (React) | 16.1.10 / React 19 |
| Mobile App | Flutter (Dart) | 3.11.3+ / Dart 3.11 |
| Database | PostgreSQL (Supabase) | 16+ |
| Cache / Queue | Redis | 7+ |
| Payments | PayHere (WebXPay) | Sandbox + Live |
| Auth | Laravel Sanctum | Token-based API |
| Roles | Spatie Permission | customer / provider / admin |
| Maps | Mapbox (web) / flutter_map (mobile) | — |
| Push Notifications | Firebase Cloud Messaging | — |

---

## 🌐 Infrastructure

### Production Deployment

**Backend API**: Coolify Server
- **IP**: 84.247.149.182
- **OS**: Linux
- **Stack**: aaPanel + Nginx + PHP-FPM 8.3

**Database**: Supabase PostgreSQL
- **Project**: imjtsrvegidosavtxmtp
- **URL**: https://imjtsrvegidosavtxmtp.supabase.co
- **Port**: 6543 (connection pooler)

**Web Frontend**: Vercel
- **Framework**: Next.js
- **Region**: Singapore (sin1)
- **Auto-deploy**: GitHub integration

---

## 📱 Features

### For Customers
- Browse services across 10+ categories
- Real-time taxi booking
- Secure escrow payments
- Live chat with providers
- Digital wallet system
- Booking management

### For Service Providers
- Multi-service listings
- Availability calendar
- Earnings dashboard
- Customer reviews
- Real-time notifications
- Analytics & insights

### For Admins
- Platform configuration
- User management
- Payment oversight
- Analytics & reports
- Category management
- Dispute resolution

---

## 🗂️ Project Structure

```
PearlHub Pro/
├── backend/          # Laravel 10 API
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── Api/V1/          # 15+ V1 controllers
│   │   │   └── Admin/           # 8 admin controllers
│   │   └── Models/              # 25+ models
│   ├── database/migrations/     # 25+ migrations
│   ├── routes/api.php
│   └── .env
├── web/              # Next.js 16.1.10 frontend
│   ├── app/                     # App Router pages
│   │   ├── (public)/           # Home, listings, detail (7 pages)
│   │   ├── dashboard/          # Customer dashboard (10 pages)
│   │   ├── provider/           # Provider panel (8 pages)
│   │   └── admin/              # Admin panel (10+ pages)
│   ├── components/             # Shared UI components
│   ├── lib/                    # API client, stores, utils
│   └── .env.local
├── mobile/           # Flutter 3.11.3 mobile app
│   ├── lib/
│   │   ├── core/               # Config, API client, models, theme
│   │   ├── features/           # Auth, listings, bookings, wallet, chat, taxi (15+ screens)
│   │   └── shared/widgets/     # ListingCard, AppShell, EmptyState
│   ├── android/
│   └── pubspec.yaml
├── docs/             # Documentation
│   ├── ARCHITECTURE.md
│   ├── API_REFERENCE.md
│   ├── DATABASE_SCHEMA.md
│   ├── WEB_APP.md
│   ├── MOBILE_APP.md
│   ├── DEVELOPMENT_GUIDE.md
│   └── ROADMAP.md
└── README.md         # ← You are here
```

**📚 Full Documentation**: See `/docs` directory for comprehensive guides

---

## 🚀 Environment Variables

### Backend (`.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `APP_NAME` | Application name | `"PearlHub Pro"` |
| `APP_ENV` | Environment | `production` |
| `APP_URL` | Backend URL | `http://84.247.149.182` |
| `DB_CONNECTION` | Database driver | `pgsql` |
| `DB_HOST` | PostgreSQL host | `db.imjtsrvegidosavtxmtp.supabase.co` |
| `DB_PORT` | PostgreSQL port | `6543` (pooler) |
| `DB_DATABASE` | Database name | `postgres` |
| `DB_USERNAME` | Database user | `postgres.imjtsrvegidosavtxmtp` |
| `DB_PASSWORD` | Database password | (from Supabase dashboard) |
| `SUPABASE_URL` | Supabase project URL | `https://imjtsrvegidosavtxmtp.supabase.co` |
| `SUPABASE_KEY` | Supabase publishable key | `sb_publishable_...` |
| `WEBXPAY_PUBLIC_KEY` | WebXPay public key | (from dashboard) |
| `WEBXPAY_SECRET_KEY` | WebXPay secret key | (from dashboard) |
| `WEBXPAY_SANDBOX` | Sandbox mode | `false` (production) |

### Web (`.env.local`)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API URL | `https://api.pearlhub.lk/api/v1` |

### Mobile (Dart Defines)

| Variable | Description | Example |
|----------|-------------|---------|
| `API_BASE_URL` | Backend API URL | `https://api.pearlhub.lk/api/v1` |

---

## API Overview

All endpoints are prefixed with `/api/v1`.

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login (returns Sanctum token) |
| GET | `/listings` | Browse listings (paginated, filterable) |
| GET | `/listings/{id}` | Listing detail |
| GET | `/listings/{id}/reviews` | Reviews for a listing |
| GET | `/categories` | All categories |
| GET | `/promos` | Active promotions |

### Authenticated Endpoints (Bearer Token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Current user profile |
| PUT | `/auth/profile` | Update profile |
| GET/POST | `/bookings` | List / create bookings |
| GET/PUT/DELETE | `/bookings/{id}` | Booking detail / update / cancel |
| POST | `/payments/create-session` | Initiate WebXPay payment |
| GET | `/wallet` | Wallet balance + transactions |
| POST | `/wallet/payout-requests` | Request payout |
| POST/GET/DELETE | `/favorites/{listing}` | Toggle favorites |
| GET | `/notifications` | List notifications |
| PATCH | `/notifications/{id}/read` | Mark as read |
| GET/POST | `/conversations` | List / start conversations |
| GET/POST | `/messages` | List / send messages |
| GET/POST | `/rides` | Ride history / request ride |
| POST | `/reviews` | Submit review |
| POST | `/kyc/documents` | Upload KYC documents |

### Provider Endpoints (role: provider)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/listings` | Create listing |
| PUT | `/listings/{id}` | Update listing |
| DELETE | `/listings/{id}` | Delete listing |

### Admin Endpoints (`/admin/*`, role: admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/dashboard` | Platform KPIs |
| GET/PUT | `/admin/users` | Manage users / suspend / unsuspend |
| GET/PUT | `/admin/bookings` | Manage bookings (confirm / cancel) |
| GET/PUT | `/admin/disputes` | Manage disputes (resolve / close) |
| GET/POST | `/admin/payouts` | Manage payouts (approve / reject) |
| GET/POST | `/admin/kyc` | Review KYC (approve / reject) |
| CRUD | `/admin/site-pages` | CMS pages (i18n: EN, SI, TA) |
| GET/PUT | `/admin/config` | Platform configuration |

---

## User Roles

| Role | Description | Capabilities |
|------|-------------|-------------|
| **customer** | Default on registration | Browse, book, review, chat, wallet, taxi |
| **provider** | Service provider | All customer + create/manage listings, view earnings |
| **admin** | Platform administrator | Full dashboard, user management, disputes, payouts, KYC, CMS |

---

## Key Features

- **Multi-Category Marketplace** — Stays, restaurants, events, activities, services, transport
- **Pearl Points** — Loyalty points system with balance tracking
- **WebXPay Integration** — HMAC-SHA256 signed payment sessions with webhook confirmation
- **Real-time Chat** — Conversation-based messaging between customers and providers
- **Taxi / Mobility** — Ride requests with map visualization and driver assignment
- **KYC Verification** — Document upload and admin review workflow
- **Dispute Resolution** — Customer-initiated disputes with admin mediation
- **Multi-language CMS** — Site pages in English, Sinhala, and Tamil
- **Admin Dashboard** — KPIs, user management, booking oversight, payout processing

---

## Database Migrations

```bash
cd backend

# Run all migrations
php artisan migrate

# Seed with sample data
php artisan db:seed

# Reset and re-seed
php artisan migrate:fresh --seed
```

---

## Running Tests

### Backend

```bash
cd backend
php artisan test
# or
./vendor/bin/phpunit
```

### Web

```bash
cd web
npm test
```

### Mobile

```bash
cd mobile
flutter test
```

---

## Building for Production

### Web (Static / SSR)

```bash
cd web
npm run build
# Output in .next/
```

### Mobile (Android APK / iOS)

```bash
cd mobile

# Android
flutter build apk --release \
  --dart-define=API_BASE_URL=https://api.pearlhub.lk/api/v1

# iOS
flutter build ios --release \
  --dart-define=API_BASE_URL=https://api.pearlhub.lk/api/v1
```

---

## Deployment

See [docs/deployment-contabo.md](docs/deployment-contabo.md) for the full Contabo VPS + aaPanel deployment guide.

Quick overview:
1. **Backend** — Nginx + PHP-FPM 8.3 on Contabo, connected to Supabase PostgreSQL
2. **Web** — Node.js 20 + PM2, reverse-proxied via Nginx
3. **Mobile** — APK distributed via Play Store or direct download
4. **SSL** — Let's Encrypt via aaPanel or Certbot

---

## License

Proprietary. All rights reserved.
