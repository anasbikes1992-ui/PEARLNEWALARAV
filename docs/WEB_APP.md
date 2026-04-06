# PearlHub Pro - Web Application Documentation

**Last Updated:** April 6, 2026  
**Framework:** Next.js 16.2.10  
**React Version:** 19.0.0  
**Current Version:** 1.0.0

---

## Table of Contents
1. [Overview](#overview)
2. [Project Structure](#project-structure)
3. [Architecture](#architecture)
4. [Page Inventory](#page-inventory)
5. [State Management](#state-management)
6. [API Integration](#api-integration)
7. [Authentication Flow](#authentication-flow)
8. [Internationalization](#internationalization)
9. [Build & Deployment](#build--deployment)
10. [Maintenance Protocol](#maintenance-protocol)

---

## Overview

**Purpose:** Multi-service marketplace web platform for Sri Lankan users

**Key Features:**
- Server-Side Rendering (SSR) for SEO
- Static Site Generation (SSG) for marketing pages
- Cookie-based authentication with auto-refresh
- Role-based UI rendering (Admin, Provider, Customer)
- Multi-language support (English, Sinhala, Tamil)
- Real-time data updates via TanStack Query
- Responsive design (mobile-first)

**Browser Support:**
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## Project Structure

```
web/
├── public/
│   ├── images/
│   ├── icons/
│   └── locales/              # Translation JSON files
│       ├── en.json
│       ├── si.json           # Sinhala
│       └── ta.json           # Tamil
├── src/
│   ├── app/
│   │   ├── (public)/         # Marketing pages (no auth required)
│   │   │   ├── page.tsx                    # Home page
│   │   │   ├── listings/
│   │   │   │   ├── page.tsx                # Browse listings
│   │   │   │   └── [id]/page.tsx           # Listing detail
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── about/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   ├── terms/page.tsx
│   │   │   └── privacy/page.tsx
│   │   │
│   │   ├── (dashboard)/      # Customer dashboard (auth required)
│   │   │   ├── layout.tsx                  # Dashboard layout with sidebar
│   │   │   ├── dashboard/page.tsx          # Overview
│   │   │   ├── bookings/
│   │   │   │   ├── page.tsx                # Bookings list
│   │   │   │   └── [id]/page.tsx           # Booking detail
│   │   │   ├── favorites/page.tsx
│   │   │   ├── messages/
│   │   │   │   ├── page.tsx                # Conversations list
│   │   │   │   └── [id]/page.tsx           # Chat view
│   │   │   ├── wallet/page.tsx
│   │   │   ├── notifications/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   ├── help/page.tsx
│   │   │   └── privacy/page.tsx
│   │   │
│   │   ├── (provider)/       # Provider panel (role: provider)
│   │   │   ├── layout.tsx
│   │   │   ├── provider/page.tsx           # Provider dashboard
│   │   │   ├── listings/
│   │   │   │   ├── page.tsx                # My listings
│   │   │   │   ├── new/page.tsx            # Create listing
│   │   │   │   └── [id]/edit/page.tsx      # Edit listing
│   │   │   ├── bookings/page.tsx           # Bookings received
│   │   │   ├── earnings/page.tsx           # Revenue analytics
│   │   │   ├── calendar/page.tsx           # Availability calendar
│   │   │   ├── messages/page.tsx
│   │   │   ├── reviews/page.tsx
│   │   │   └── settings/page.tsx
│   │   │
│   │   ├── (admin)/          # Admin panel (role: admin)
│   │   │   ├── layout.tsx
│   │   │   ├── admin/page.tsx              # Admin dashboard
│   │   │   ├── users/
│   │   │   │   ├── page.tsx                # Users list
│   │   │   │   └── [id]/page.tsx           # User detail
│   │   │   ├── listings/page.tsx           # Approve/feature listings
│   │   │   ├── bookings/page.tsx           # Resolve disputes
│   │   │   ├── payments/page.tsx           # Payment monitoring
│   │   │   ├── categories/page.tsx         # Manage categories
│   │   │   ├── reports/page.tsx            # Analytics reports
│   │   │   ├── platform-config/page.tsx    # Fees, limits, settings
│   │   │   └── site-pages/page.tsx         # Edit CMS pages
│   │   │
│   │   ├── api/              # API route handlers (for web-only operations)
│   │   │   └── auth/
│   │   │       ├── refresh/route.ts        # Token refresh endpoint
│   │   │       └── me/route.ts             # Current user endpoint
│   │   │
│   │   ├── layout.tsx        # Root layout (providers, fonts)
│   │   └── globals.css       # Tailwind imports + custom styles
│   │
│   ├── components/
│   │   ├── ui/               # Shadcn UI components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown.tsx
│   │   │   ├── table.tsx
│   │   │   ├── card.tsx
│   │   │   └── ... (20+ components)
│   │   │
│   │   ├── forms/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   ├── ListingForm.tsx
│   │   │   ├── BookingForm.tsx
│   │   │   └── ReviewForm.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Header.tsx                  # Public header with nav
│   │   │   ├── Footer.tsx
│   │   │   ├── DashboardSidebar.tsx
│   │   │   ├── ProviderSidebar.tsx
│   │   │   └── AdminSidebar.tsx
│   │   │
│   │   └── shared/
│   │       ├── ListingCard.tsx
│   │       ├── BookingCard.tsx
│   │       ├── UserAvatar.tsx
│   │       ├── StatusBadge.tsx
│   │       ├── MapView.tsx                 # Mapbox integration
│   │       ├── ChatBubble.tsx
│   │       └── NotificationItem.tsx
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts                   # Axios instance with interceptors
│   │   │   ├── auth.ts                     # Auth API methods (5)
│   │   │   ├── listings.ts                 # Listings API methods (8)
│   │   │   ├── bookings.ts                 # Bookings API methods (5)
│   │   │   ├── payments.ts                 # Payments API methods (2)
│   │   │   ├── reviews.ts                  # Reviews API methods (3)
│   │   │   ├── favorites.ts                # Favorites API methods (2)
│   │   │   ├── wallet.ts                   # Wallet API methods (2)
│   │   │   ├── messages.ts                 # Messages API methods (4)
│   │   │   ├── notifications.ts            # Notifications API methods (2)
│   │   │   ├── admin.ts                    # Admin API methods (20+)
│   │   │   └── types.ts                    # TypeScript interfaces
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.ts                  # Auth state hook
│   │   │   ├── useListings.ts              # TanStack Query for listings
│   │   │   ├── useBookings.ts
│   │   │   ├── useWallet.ts
│   │   │   ├── useNotifications.ts
│   │   │   └── useDebounce.ts              # Generic debounce hook
│   │   │
│   │   ├── utils/
│   │   │   ├── cn.ts                       # Tailwind class merger
│   │   │   ├── formatters.ts               # Date, currency, etc.
│   │   │   ├── validators.ts               # Zod schemas
│   │   │   └── constants.ts                # App-wide constants
│   │   │
│   │   └── providers/
│   │       ├── QueryProvider.tsx           # TanStack Query wrapper
│   │       ├── AuthProvider.tsx            # Auth context
│   │       └── ThemeProvider.tsx           # Future: Dark mode
│   │
│   ├── middleware.ts         # Auth protection for protected routes
│   ├── i18n.ts              # next-intl configuration
│   └── types/
│       ├── api.ts           # Backend API response types
│       └── global.d.ts      # Global type declarations
│
├── .env.example             # Environment variables template
├── next.config.ts           # Next.js configuration
├── tailwind.config.ts       # Tailwind CSS customization
├── tsconfig.json            # TypeScript configuration
├── package.json
└── README.md
```

---

## Architecture

### Next.js 16 App Router Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT BROWSER                        │
│                                                          │
│  ├─ React 19 Client Components                          │
│  ├─ TanStack Query Cache                                │
│  ├─ Cookie Storage (auth token)                         │
│  └─ Service Worker (future: PWA)                        │
└────────────────────┬────────────────────────────────────┘
                     │ HTTPS
                     ▼
┌─────────────────────────────────────────────────────────┐
│                  NEXT.JS SERVER                          │
│                (Vercel Edge or Node)                     │
│                                                          │
│  ├─ Server Components (RSC)                             │
│  ├─ API Routes (/api/*)                                 │
│  ├─ Middleware (auth check)                             │
│  ├─ SSR/SSG Rendering                                   │
│  └─ Internationalization (next-intl)                    │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST
                     ▼
┌─────────────────────────────────────────────────────────┐
│              LARAVEL API BACKEND                         │
│         (api.pearlhub.lk or localhost:8000)             │
│                                                          │
│  └─ See docs/API_REFERENCE.md                           │
└─────────────────────────────────────────────────────────┘
```

### Rendering Strategies

**Static Site Generation (SSG):**
- Home page (`/`)
- About, Contact, Terms, Privacy pages
- Pre-rendered at build time
- ISR (Incremental Static Regeneration) for listing categories

**Server-Side Rendering (SSR):**
- Listing detail pages (`/listings/[id]`)
- User dashboard pages (requires auth)
- SEO-critical dynamic pages

**Client-Side Rendering (CSR):**
- Real-time chat messages
- Notifications updates
- Interactive filters (search, category selection)

---

## Page Inventory

### Public Pages (8 pages) - No Authentication Required

**Home Page (`/`)**
```tsx
Features:
- Hero section with search bar
- Featured categories (Property, Vehicles, Services, Taxi)
- Popular listings carousel
- How it works section
- Testimonials
- Call-to-action for providers
- Footer with links

SEO:
- Title: "PearlHub Pro - Sri Lanka's Marketplace"
- Meta description optimized for Google
- Open Graph tags for social sharing
- Structured data (JSON-LD)
```

**Listings Browse (`/listings`)**
```tsx
Features:
- Search bar (debounced 300ms)
- Category filter tabs
- City dropdown
- Price range slider
- Sort by (newest, price, rating)
- Grid/List view toggle
- Pagination (20 per page)
- Infinite scroll (optional)

State Management:
- URL query params for filters (shareable links)
- TanStack Query with 5min cache
```

**Listing Detail (`/listings/[id]`)**
```tsx
Features:
- Image gallery (lightbox on click)
- Provider info card (avatar, name, rating, joined date)
- Price, location, amenities
- Full description
- Availability calendar (if applicable)
- Reviews section (paginated)
- Map view (Mapbox GL JS)
- "Contact Provider" button → Opens chat
- "Book Now" button → Opens booking modal

Dynamic Data:
- SSR for SEO (pre-rendered with listing data)
- Client-side for real-time availability
```

**Login (`/login`)**
```tsx
Features:
- Email/password form (Zod validation)
- "Remember me" checkbox
- "Forgot password" link (future)
- Social login buttons (Google/Facebook - future)
- Redirect to /dashboard after login

Security:
- CSRF protection via Next.js
- Rate limiting (5 attempts per 15min)
- Cookie with httpOnly flag
```

**Register (`/register`)**
```tsx
Features:
- Full name, email, password, phone, role selection
- Password strength indicator
- Terms & conditions checkbox
- Email verification sent (future)
- Auto-login after registration

Validation:
- Zod schema with custom rules
- Real-time field validation
- Backend validation errors displayed
```

**About (`/about`)** - Static content  
**Contact (`/contact`)** - Contact form submits to Laravel API  
**Terms (`/terms`)** - Terms of service (CMS-editable by admin)  
**Privacy (`/privacy`)** - Privacy policy (CMS-editable by admin)

---

### Customer Dashboard (10 pages) - Auth Required

**Dashboard Layout:**
```tsx
Layout Features:
- Left sidebar with navigation
- Top bar with notifications bell, user dropdown
- Breadcrumb navigation
- Logout button

Middleware Protection:
- Redirects to /login if not authenticated
- Refreshes token automatically when expired
```

**Dashboard Overview (`/dashboard`)**
```tsx
Widgets:
- Active bookings count
- Favorite listings count
- Unread messages count
- Wallet balance
- Recent activity timeline
- Quick actions (book, message, add favorite)
```

**Bookings (`/dashboard/bookings`)**
```tsx
Features:
- Tab filters (All, Pending, Confirmed, Completed, Cancelled)
- Search by listing name
- Sort by date
- Table view with columns:
  - Listing name (with image thumbnail)
  - Provider name
  - Dates
  - Status badge
  - Total price
  - Actions (View, Cancel, Review)
- Pagination

Booking Detail Modal:
- Full booking info
- Payment details
- Contact provider buttons (Call, Message)
- Cancel booking (with refund policy warning)
- Leave review (after completion)
```

**Favorites (`/dashboard/favorites`)**
```tsx
Features:
- Grid of favorited listings
- Remove from favorites button
- Direct link to listing detail
- Empty state if no favorites
```

**Messages (`/dashboard/messages`)**
```tsx
Conversations List:
- List of all conversations
- Unread count badge
- Last message preview
- Timestamp (timeago format)

Chat View (`/dashboard/messages/[id]`):
- Message bubbles (sent/received)
- Text input with emoji picker (future)
- Send button
- Load more (pagination for history)
- Auto-scroll to bottom
- Polling every 5 seconds for new messages
```

**Wallet (`/dashboard/wallet`)**
```tsx
Sections:
1. Balance Card
   - Available balance
   - Pending balance (from bookings)
   - Total earned
   - Total withdrawn

2. Payout Request Form
   - Amount (min LKR 1,000)
   - Bank details (name, account #, branch)
   - Submit for admin approval

3. Transaction History Table
   - Type (Credit/Debit)
   - Description
   - Amount (+ green / - red)
   - Date
   - Status
   - Pagination
```

**Notifications (`/dashboard/notifications`)**
```tsx
Features:
- List of all notifications
- Unread indicator (blue dot)
- Click to mark as read and navigate
- "Mark all as read" button
- Grouped by date (Today, Yesterday, Older)
- Empty state illustration
```

**Profile (`/dashboard/profile`)**
```tsx
Features:
- Avatar upload (drag & drop or click)
- Edit name, email (read-only), phone, bio
- Change password section
- Delete account button (with confirmation modal)
- Save button (optimistic update)
```

**Settings (`/dashboard/settings`)**
```tsx
Sections:
- Notification preferences (email, push)
- Language selection (English, Sinhala, Tamil)
- Privacy settings (profile visibility)
- Account settings (email verification status)
```

**Help (`/dashboard/help`)** - FAQ accordion + contact support form  
**Privacy (`/dashboard/privacy`)** - User-specific privacy settings

---

### Provider Panel (7 pages) - Role: Provider

**Provider Dashboard (`/provider`)**
```tsx
Widgets:
- Total listings count
- Active bookings count
- Total earnings (this month)
- Rating average
- Revenue chart (Recharts area chart, last 30 days)
- Recent bookings table
- Quick actions (Create listing, View earnings)

Analytics:
- Booking rate (bookings / views)
- Popular listing (most booked)
- Busiest day of week
```

**My Listings (`/provider/listings`)**
```tsx
Features:
- Table view with columns:
  - Thumbnail
  - Title
  - Category
  - Price
  - Status (Active/Paused/Pending Approval)
  - Views
  - Bookings count
  - Actions (Edit, Pause/Resume, Delete)
- "Create New Listing" button
- Search & category filter
- Pagination

List Item Actions:
- Edit → `/provider/listings/[id]/edit`
- Pause/Resume → Toggle active status
- Delete → Confirmation modal
```

**Create/Edit Listing (`/provider/listings/new` or `/provider/listings/[id]/edit`)**
```tsx
Form Sections:
1. Basic Info
   - Title, Description, Category
   
2. Pricing
   - Base price, Currency (LKR)
   - Pricing type (hourly, daily, fixed)
   
3. Location
   - Address, City, Postal Code
   - Map picker (Mapbox with draggable marker)
   
4. Amenities/Features
   - Checkboxes for amenities (WiFi, Parking, etc.)
   
5. Images
   - Drag & drop image uploader
   - Max 10 images
   - Reorder by drag
   
6. Availability (future)
   - Calendar with blocked dates
   
Validation:
- Zod schema validation
- Real-time error display
- Image size limit (5MB each)
- Submit to Laravel API
```

**Bookings Received (`/provider/bookings`)**
```tsx
Features:
- Filter by status (Pending, Confirmed, Completed, Cancelled)
- Approve/Reject pending bookings
- View customer contact info
- Mark as completed
- Initiate chat with customer
```

**Earnings (`/provider/earnings`)**
```tsx
Widgets:
- Total earnings card
- Pending balance (escrow)
- Withdrawn amount
- Revenue chart (bar chart by month, Recharts)
- Top earning listings (pie chart)
- Transaction history table with export CSV
```

**Calendar (`/provider/calendar`)**
```tsx
Features:
- Monthly view with bookings displayed
- Click date to block/unblock availability
- View booking details on click
- Color coding (confirmed: green, pending: yellow)
```

**Messages, Reviews, Settings** - Similar to customer dashboard

---

### Admin Panel (9 pages) - Role: Admin

**Admin Dashboard (`/admin`)**
```tsx
KPI Cards:
- Total users (with growth %)
- Total listings (pending approval count)
- Total revenue (this month vs last month)
- Active bookings

Charts:
- Revenue by category (pie chart)
- User registrations over time (line chart)
- Bookings by status (bar chart)
- Top providers (leaderboard table)

Quick Actions:
- Approve pending listings
- Resolve disputes
- View reports
```

**Users Management (`/admin/users`)**
```tsx
Features:
- Table with columns:
  - ID, Avatar, Name, Email, Phone, Role, Status, Joined Date, Actions
- Search by name/email
- Filter by role (All, Admin, Provider, Customer, Driver)
- Filter by status (Active, Suspended, Banned)
- Actions:
  - View detail → `/admin/users/[id]`
  - Edit role
  - Suspend/Ban user
  - Delete (soft delete)
- Pagination
- Export to CSV

User Detail Page:
- Profile info
- Activity log (logins, bookings, messages)
- Listings (if provider)
- Bookings history
- Reviews given/received
- Wallet transactions
- Ban/Suspend with reason
```

**Listings Management (`/admin/listings`)**
```tsx
Features:
- Filter by status (All, Pending, Approved, Rejected, Paused)
- Filter by category
- Search by title
- Table columns:
  - ID, Thumbnail, Title, Provider, Category, Price, Status, Created Date, Actions
- Actions:
  - Approve (changes status to active)
  - Reject with reason
  - Feature (show on homepage)
  - Delete

Approval Workflow:
- View listing detail
- Check for policy violations
- Approve or reject with message to provider
```

**Bookings Management (`/admin/bookings`)**
```tsx
Features:
- Filter by status (especially Disputed)
- View booking details
- See both customer and provider sides
- Resolve disputes:
  - Full refund to customer
  - Partial refund
  - No refund (provider wins)
- Manually mark as completed
- Contact both parties via messaging
```

**Payments Monitoring (`/admin/payments`)**
```tsx
Features:
- Table of all payments
- Filter by status (Success, Pending, Failed, Refunded)
- Search by transaction ID
- Columns:
  - Transaction ID, Booking ID, Customer, Provider, Amount, Status, Date
- View PayHere webhook logs
- Manual refund button (admin override)
- Export payment report (CSV/PDF)
```

**Categories Management (`/admin/categories`)**
```tsx
Features:
- List all categories (Property, Vehicles, Services, Taxi, etc.)
- Create new category:
  - Name, Icon (upload SVG), Description, Display Order
- Edit existing categories
- Delete (if no listings associated)
- Reorder by drag-and-drop
```

**Reports (`/admin/reports`)**
```tsx
Reports Available:
1. Revenue Report
   - Date range selector
   - Revenue by category
   - Revenue by provider
   - Export to PDF/CSV
   
2. Bookings Report
   - Total bookings by status
   - Conversion rate (listings views → bookings)
   - Average booking value
   
3. User Growth Report
   - New registrations over time
   - User retention rate
   - Active users (last 30 days)
   
4. Platform Health
   - Uptime monitoring
   - API response times
   - Error rate
   - Database size
```

**Platform Configuration (`/admin/platform-config`)**
```tsx
Settings:
1. Fees & Commissions
   - Platform commission %
   - Payment gateway fee %
   - Minimum payout amount
   
2. Limits
   - Max images per listing
   - Max message length
   - File upload size limits
   
3. Features Toggles
   - Enable/disable taxi module
   - Enable/disable messaging
   - Maintenance mode
   
4. Notifications
   - Email templates
   - SMS templates (future)
   - Push notification settings
```

**Site Pages (`/admin/site-pages`)**
```tsx
Features:
- CMS for editing static pages (About, Terms, Privacy, Help)
- Rich text editor (Tiptap or similar)
- Preview before publish
- Version history (future)
```

---

## State Management

### TanStack Query (React Query v5)

**Why TanStack Query?**
- Automatic caching with stale-while-revalidate
- Background refetching
- Optimistic updates
- Request deduplication
- Auto garbage collection

**Query Configuration:**
```typescript
// lib/providers/QueryProvider.tsx
export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,        // 5 minutes
        gcTime: 10 * 60 * 1000,          // 10 minutes (formerly cacheTime)
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

**Hook Examples:**

**Listings:**
```typescript
// lib/hooks/useListings.ts
export function useListings(filters?: ListingFilters) {
  return useQuery({
    queryKey: ['listings', filters],
    queryFn: () => api.listings.getAll(filters),
    staleTime: 5 * 60 * 1000,  // Fresh for 5 minutes
  });
}

export function useListing(id: number) {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: () => api.listings.getById(id),
    enabled: !!id,  // Only fetch if ID exists
  });
}

export function useCreateListing() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.listings.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}
```

**Bookings:**
```typescript
export function useBookings(filters?: BookingFilters) {
  return useQuery({
    queryKey: ['bookings', filters],
    queryFn: () => api.bookings.getAll(filters),
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.bookings.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });  // Refund affects wallet
    },
  });
}
```

**Optimistic Updates Example:**
```typescript
export function useToggleFavorite() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (listingId: number) => api.favorites.toggle(listingId),
    onMutate: async (listingId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['favorites'] });
      
      // Snapshot previous value
      const previousFavorites = queryClient.getQueryData<Favorite[]>(['favorites']);
      
      // Optimistically update UI
      queryClient.setQueryData<Favorite[]>(['favorites'], (old) => {
        return old?.filter(fav => fav.listing_id !== listingId) || [];
      });
      
      return { previousFavorites };
    },
    onError: (err, listingId, context) => {
      // Rollback on error
      queryClient.setQueryData(['favorites'], context?.previousFavorites);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
}
```

---

## API Integration

### Axios Client Configuration

**File:** `lib/api/client.ts`

```typescript
import axios from 'axios';
import Cookies from 'js-cookie';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,  // Send cookies with requests
});

// Request interceptor: Add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = Cookies.get('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle errors and token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If 401 and not already retried, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        
        Cookies.set('auth_token', data.token);
        originalRequest.headers.Authorization = `Bearer ${data.token}`;
        
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        Cookies.remove('auth_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
```

### API Method Structure

**Example:** `lib/api/listings.ts`

```typescript
import apiClient from './client';
import { Listing, PaginatedResponse, ListingFilters } from './types';

export const listingsApi = {
  getAll: async (filters?: ListingFilters): Promise<PaginatedResponse<Listing>> => {
    const params = new URLSearchParams();
    if (filters?.category_id) params.append('category_id', String(filters.category_id));
    if (filters?.city) params.append('city', filters.city);
    if (filters?.min_price) params.append('min_price', String(filters.min_price));
    if (filters?.max_price) params.append('max_price', String(filters.max_price));
    if (filters?.search) params.append('search', filters.search);
    if (filters?.sort) params.append('sort', filters.sort);
    
    const { data } = await apiClient.get<PaginatedResponse<Listing>>(
      `/listings?${params.toString()}`
    );
    return data;
  },
  
  getById: async (id: number): Promise<Listing> => {
    const { data } = await apiClient.get<{ data: Listing }>(`/listings/${id}`);
    return data.data;
  },
  
  create: async (listingData: FormData): Promise<Listing> => {
    const { data } = await apiClient.post<{ data: Listing }>('/listings', listingData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  
  update: async (id: number, listingData: FormData): Promise<Listing> => {
    const { data } = await apiClient.post<{ data: Listing }>(
      `/listings/${id}?_method=PUT`,
      listingData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },
  
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/listings/${id}`);
  },
};
```

---

## Authentication Flow

### Cookie-Based Authentication

**Login Flow:**
```
1. User submits email/password → POST /api/v1/auth/login
2. Backend validates credentials
3. Backend returns { token, user }
4. Frontend stores token in httpOnly cookie (secure in production)
5. Frontend stores user in localStorage (for UI, non-sensitive)
6. Redirect to /dashboard
```

**Auth Provider:**
```typescript
// lib/providers/AuthProvider.tsx
export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Check if user is logged in on mount
    const initAuth = async () => {
      const token = Cookies.get('auth_token');
      if (token) {
        try {
          const userData = await api.auth.me();
          setUser(userData);
        } catch (error) {
          Cookies.remove('auth_token');
        }
      }
      setLoading(false);
    };
    
    initAuth();
  }, []);
  
  const login = async (email: string, password: string) => {
    const { token, user } = await api.auth.login(email, password);
    Cookies.set('auth_token', token, { expires: 7 }); // 7 days
    setUser(user);
  };
  
  const logout = async () => {
    await api.auth.logout();
    Cookies.remove('auth_token');
    setUser(null);
  };
  
  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
```

**Middleware Protection:**
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  const { pathname } = request.nextUrl;
  
  // Protected routes
  const protectedRoutes = ['/dashboard', '/provider', '/admin'];
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  
  // Redirect to login if accessing protected route without token
  if (isProtectedRoute && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }
  
  // Redirect to dashboard if accessing login/register with token
  if ((pathname === '/login' || pathname === '/register') && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/provider/:path*', '/admin/:path*', '/login', '/register'],
};
```

---

## Internationalization

### next-intl Configuration

**Supported Languages:**
- English (en) - Default
- Sinhala (si)
- Tamil (ta)

**Files:**
```
public/locales/
├── en.json
├── si.json
└── ta.json
```

**Translation Files Structure:**
```json
// public/locales/en.json
{
  "common": {
    "login": "Login",
    "register": "Register",
    "logout": "Logout",
    "search": "Search",
    "filter": "Filter"
  },
  "home": {
    "hero": {
      "title": "Find Services Near You",
      "subtitle": "Book everything from properties to taxi rides"
    }
  },
  "dashboard": {
    "title": "Dashboard",
    "bookings": "My Bookings",
    "favorites": "Favorites"
  }
}
```

**Usage in Components:**
```typescript
import { useTranslations } from 'next-intl';

export default function Header() {
  const t = useTranslations('common');
  
  return (
    <header>
      <button>{t('login')}</button>
      <button>{t('register')}</button>
    </header>
  );
}
```

**Language Switcher:**
```typescript
export function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  
  const changeLanguage = (locale: string) => {
    router.push(pathname, { locale });
  };
  
  return (
    <select onChange={(e) => changeLanguage(e.target.value)}>
      <option value="en">English</option>
      <option value="si">සිංහල</option>
      <option value="ta">தமிழ்</option>
    </select>
  );
}
```

---

## Build & Deployment

### Development
```bash
npm run dev
# Runs on http://localhost:3000
```

### Environment Variables

**File:** `.env.local` (for development)

```bash
# API
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Mapbox
NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_mapbox_token_here

# App
NEXT_PUBLIC_APP_NAME="PearlHub Pro"
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Analytics (future)
# NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

### Production Build
```bash
# Build for production
npm run build

# Start production server
npm start

# Or deploy to Vercel
vercel --prod
```

### Deployment Options

**Option 1: Vercel (Recommended)**
- Zero-config deployment
- Automatic HTTPS
- Edge CDN
- ISR support
- Free tier: 100GB bandwidth/month

**Option 2: aaPanel (Self-Hosted)**
```bash
# SSH into Contabo VPS
cd /www/wwwroot/pearlhub-web
git pull origin main
npm install
npm run build
pm2 restart pearlhub-web
```

**PM2 Configuration:**
```json
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'pearlhub-web',
    script: 'npm',
    args: 'start',
    cwd: '/www/wwwroot/pearlhub-web',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      NEXT_PUBLIC_API_URL: 'https://api.pearlhub.lk/api/v1',
    },
  }],
};
```

**Nginx Reverse Proxy:**
```nginx
# /www/server/panel/vhost/nginx/pearlhub.lk.conf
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
    }
}
```

---

## Maintenance Protocol

**For Development Team:**

1. **When adding a new page:**
   - Create in appropriate route group: `(public)`, `(dashboard)`, `(provider)`, or `(admin)`
   - Add to sidebar navigation if applicable
   - Add translation keys to all locale files
   - Update this documentation

2. **When adding a new API endpoint:**
   - Add method to `lib/api/{module}.ts`
   - Create TypeScript interface in `lib/api/types.ts`
   - Create TanStack Query hook in `lib/hooks/use{Module}.ts`
   - Update `docs/API_REFERENCE.md`

3. **When updating UI components:**
   - Follow shadcn/ui patterns for consistency
   - Ensure responsive design (mobile-first)
   - Test on Chrome, Firefox, Safari
   - Check accessibility (ARIA labels, keyboard navigation)

4. **Before each release:**
   - Run `npm run build` and fix all errors/warnings
   - Test all critical user flows manually
   - Update `docs/CHANGELOG.md`
   - Tag release in Git: `git tag v1.1.0`

---

**Next:** See `docs/DATABASE_SCHEMA.md` for database documentation  
**Backend API:** See `docs/API_REFERENCE.md`  
**Mobile App:** See `docs/MOBILE_APP.md`
