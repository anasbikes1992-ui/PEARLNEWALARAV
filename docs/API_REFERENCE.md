# PearlHub Pro - Complete API Reference

**Last Updated:** April 6, 2026  
**API Version:** v1  
**Base URL:** `https://api.pearlhub.lk/api/v1` (Production)  
**Base URL:** `http://localhost:8000/api/v1` (Development)

---

## Table of Contents
1. [Authentication](#authentication)
2. [User Management](#user-management)
3. [Listings](#listings)
4. [Bookings](#bookings)
5. [Payments](#payments)
6. [Reviews](#reviews)
7. [Favorites](#favorites)
8. [Wallet](#wallet)
9. [Conversations & Messages](#conversations--messages)
10. [Notifications](#notifications)
11. [Taxi Rides](#taxi-rides)
12. [KYC Verification](#kyc-verification)
13. [Admin Endpoints](#admin-endpoints)
14. [Error Handling](#error-handling)

---

## Authentication

### Register New User
```http
POST /api/v1/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "password_confirmation": "SecurePass123!",
  "phone": "+94771234567",
  "role": "customer" // or "provider"
}
```

**Response (201 Created):**
```json
{
  "token": "1|abc123def456...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+94771234567",
    "role": "customer",
    "is_verified": false,
    "created_at": "2026-04-06T10:30:00.000000Z"
  }
}
```

### Login
```http
POST /api/v1/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "token": "2|xyz789abc123...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "is_verified": true,
    "avatar_url": "https://api.pearlhub.lk/storage/avatars/1.jpg"
  }
}
```

### Logout
```http
POST /api/v1/logout
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "message": "Logged out successfully"
}
```

### Get Current User
```http
GET /api/v1/user
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+94771234567",
  "role": "customer",
  "is_verified": true,
  "email_verified_at": "2026-04-05T14:20:00.000000Z",
  "avatar_url": "https://api.pearlhub.lk/storage/avatars/1.jpg",
  "created_at": "2026-04-01T10:30:00.000000Z"
}
```

### Update Profile
```http
PUT /api/v1/user/profile
Authorization: Bearer {token}
Content-Type: multipart/form-data

name=John Updated
phone=+94777654321
bio=Experienced property manager
avatar=[file]
```

**Response (200 OK):**
```json
{
  "message": "Profile updated successfully",
  "user": { ... }
}
```

---

## User Management

### Get User Profile (Public)
```http
GET /api/v1/users/{id}
```

**Response (200 OK):**
```json
{
  "id": 5,
  "name": "Jane Provider",
  "avatar_url": "...",
  "bio": "Professional cleaning service provider",
  "is_verified": true,
  "member_since": "2025-12-15T08:00:00.000000Z",
  "total_listings": 12,
  "average_rating": 4.8,
  "total_reviews": 45
}
```

---

## Listings

### Get All Listings
```http
GET /api/v1/listings?page=1&per_page=20&category_id=2&city=Colombo&min_price=1000&max_price=50000&sort=newest
Authorization: Bearer {token} (optional)
```

**Query Parameters:**
- `page` - Page number (default: 1)
- `per_page` - Items per page (default: 20, max: 100)
- `category_id` - Filter by category
- `city` - Filter by city name
- `min_price` - Minimum price
- `max_price` - Maximum price
- `search` - Text search in title/description
- `sort` - Sort order: `newest`, `price_low`, `price_high`, `rating`

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Modern 3BR Apartment in Colombo 7",
      "description": "Fully furnished apartment with sea view...",
      "category": {
        "id": 1,
        "name": "Property Rentals",
        "slug": "property-rentals"
      },
      "user": {
        "id": 5,
        "name": "Jane Provider",
        "avatar_url": "..."
      },
      "price": 75000.00,
      "price_unit": "per_month",
      "currency": "LKR",
      "location": {
        "city": "Colombo",
        "district": "Colombo",
        "address": "Galle Road, Colombo 7",
        "latitude": 6.9271,
        "longitude": 79.8612
      },
      "images": [
        {
          "id": 1,
          "url": "https://api.pearlhub.lk/storage/listings/1/main.jpg",
          "is_primary": true
        },
        {
          "id": 2,
          "url": "https://api.pearlhub.lk/storage/listings/1/room1.jpg",
          "is_primary": false
        }
      ],
      "average_rating": 4.7,
      "total_reviews": 23,
      "is_available": true,
      "is_featured": true,
      "is_favorited": false,
      "created_at": "2026-03-15T12:00:00.000000Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 5,
    "per_page": 20,
    "total": 98
  }
}
```

### Get Single Listing
```http
GET /api/v1/listings/{id}
Authorization: Bearer {token} (optional)
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "Modern 3BR Apartment in Colombo 7",
  "description": "Fully furnished apartment...",
  "category": { ... },
  "user": {
    "id": 5,
    "name": "Jane Provider",
    "avatar_url": "...",
    "is_verified": true,
    "average_rating": 4.8
  },
  "price": 75000.00,
  "price_unit": "per_month",
  "currency": "LKR",
  "location": { ... },
  "images": [ ... ],
  "amenities": [
    "Air Conditioning",
    "WiFi",
    "Parking",
    "Security"
  ],
  "rules": [
    "No pets",
    "No smoking"
  ],
  "availability": {
    "available_from": "2026-05-01",
    "min_booking_duration": 30,
    "max_booking_duration": 365
  },
  "average_rating": 4.7,
  "total_reviews": 23,
  "is_available": true,
  "is_favorited": false,
  "view_count": 1247,
  "created_at": "2026-03-15T12:00:00.000000Z",
  "updated_at": "2026-04-05T09:30:00.000000Z"
}
```

### Create Listing (Provider Only)
```http
POST /api/v1/listings
Authorization: Bearer {token}
Content-Type: multipart/form-data

title=Modern 3BR Apartment in Colombo 7
description=Fully furnished apartment with sea view...
category_id=1
price=75000
price_unit=per_month
city=Colombo
district=Colombo
address=Galle Road, Colombo 7
latitude=6.9271
longitude=79.8612
amenities[]=Air Conditioning
amenities[]=WiFi
images[]=[file1]
images[]=[file2]
is_available=1
```

**Response (201 Created):**
```json
{
  "message": "Listing created successfully",
  "listing": { ... }
}
```

### Update Listing
```http
PUT /api/v1/listings/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Updated Title",
  "price": 80000,
  "is_available": true
}
```

### Delete Listing
```http
DELETE /api/v1/listings/{id}
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "message": "Listing deleted successfully"
}
```

### Get Listing Reviews
```http
GET /api/v1/listings/{id}/reviews?page=1
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "user": {
        "id": 3,
        "name": "Alice Customer",
        "avatar_url": "..."
      },
      "rating": 5,
      "comment": "Excellent property, very clean and well maintained!",
      "created_at": "2026-04-01T14:30:00.000000Z"
    }
  ],
  "meta": { ... }
}
```

### Get Categories
```http
GET /api/v1/categories
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Property Rentals",
      "slug": "property-rentals",
      "icon": "home",
      "listings_count": 245
    },
    {
      "id": 2,
      "name": "Vehicle Rentals",
      "slug": "vehicle-rentals",
      "icon": "car",
      "listings_count": 89
    },
    {
      "id": 3,
      "name": "Services",
      "slug": "services",
      "icon": "briefcase",
      "listings_count": 167
    },
    {
      "id": 4,
      "name": "Taxi Services",
      "slug": "taxi-services",
      "icon": "taxi",
      "listings_count": 45
    }
  ]
}
```

---

## Bookings

### Get My Bookings
```http
GET /api/v1/bookings?status=pending&page=1
Authorization: Bearer {token}
```

**Query Parameters:**
- `status` - Filter: `pending`, `confirmed`, `completed`, `cancelled`, `all`
- `role` - Filter: `customer` (bookings I made), `provider` (bookings for my listings)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "listing": {
        "id": 1,
        "title": "Modern 3BR Apartment",
        "price": 75000,
        "images": [ ... ]
      },
      "customer": {
        "id": 3,
        "name": "Alice Customer",
        "phone": "+94771234567"
      },
      "start_date": "2026-05-01",
      "end_date": "2026-05-31",
      "total_days": 30,
      "total_price": 75000.00,
      "status": "confirmed",
      "payment_status": "paid",
      "created_at": "2026-04-03T10:00:00.000000Z",
      "updated_at": "2026-04-03T10:15:00.000000Z"
    }
  ],
  "meta": { ... }
}
```

### Get Single Booking
```http
GET /api/v1/bookings/{id}
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "listing": { ... },
  "customer": { ... },
  "provider": {
    "id": 5,
    "name": "Jane Provider",
    "phone": "+94777654321"
  },
  "start_date": "2026-05-01",
  "end_date": "2026-05-31",
  "total_days": 30,
  "total_price": 75000.00,
  "platform_fee": 3750.00,
  "provider_earnings": 71250.00,
  "status": "confirmed",
  "payment_status": "paid",
  "payment": {
    "id": 1,
    "method": "payhere",
    "transaction_id": "PH12345678",
    "paid_at": "2026-04-03T10:15:00.000000Z"
  },
  "notes": "Please arrange check-in after 2 PM",
  "created_at": "2026-04-03T10:00:00.000000Z"
}
```

### Create Booking
```http
POST /api/v1/bookings
Authorization: Bearer {token}
Content-Type: application/json

{
  "listing_id": 1,
  "start_date": "2026-05-01",
  "end_date": "2026-05-31",
  "notes": "Please arrange early check-in if possible",
  "payment_method": "payhere"
}
```

**Response (201 Created):**
```json
{
  "message": "Booking created successfully",
  "booking": { ... },
  "payment_url": "https://www.payhere.lk/pay/checkout?order_id=BK1234&..."
}
```

**Note:** User is redirected to PayHere payment page. After payment, PayHere webhook updates booking status.

### Update Booking Status (Provider Only)
```http
PUT /api/v1/bookings/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "confirmed" // or "rejected"
}
```

### Cancel Booking
```http
DELETE /api/v1/bookings/{id}
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "message": "Booking cancelled successfully",
  "refund": {
    "amount": 75000.00,
    "refund_method": "escrow_release",
    "processed_at": "2026-04-06T11:00:00.000000Z"
  }
}
```

**Cancellation Policy:**
- More than 7 days before: Full refund
- 3-7 days before: 50% refund
- Less than 3 days: No refund

---

## Payments

### PayHere Webhook (Internal)
```http
POST /api/v1/payment/webhook
Content-Type: application/x-www-form-urlencoded

merchant_id=1234567
order_id=BK123
payment_id=320012345678
payhere_amount=75000.00
payhere_currency=LKR
status_code=2
md5sig=abc123def456...
```

**Response (200 OK):**
```json
{
  "status": "success"
}
```

**Handled Internally:**
1. Verifies MD5 hash
2. Updates booking to `confirmed`
3. Creates payment record
4. Holds funds in escrow
5. Sends FCM notification to provider

### Get Payment History
```http
GET /api/v1/payments?page=1
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "booking_id": 1,
      "amount": 75000.00,
      "currency": "LKR",
      "method": "payhere",
      "transaction_id": "PH320012345678",
      "status": "completed",
      "paid_at": "2026-04-03T10:15:00.000000Z"
    }
  ],
  "meta": { ... }
}
```

---

## Reviews

### Create Review
```http
POST /api/v1/reviews
Authorization: Bearer {token}
Content-Type: application/json

{
  "listing_id": 1,
  "booking_id": 5,
  "rating": 5,
  "comment": "Excellent property, very clean and well maintained!"
}
```

**Response (201 Created):**
```json
{
  "message": "Review created successfully",
  "review": {
    "id": 1,
    "user": { ... },
    "listing_id": 1,
    "booking_id": 5,
    "rating": 5,
    "comment": "Excellent property, very clean and well maintained!",
    "created_at": "2026-04-06T12:00:00.000000Z"
  }
}
```

**Constraints:**
- Can only review after booking is completed
- One review per booking
- Rating: 1-5 stars

### Update Review
```http
PUT /api/v1/reviews/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "rating": 4,
  "comment": "Updated comment"
}
```

### Delete Review
```http
DELETE /api/v1/reviews/{id}
Authorization: Bearer {token}
```

---

## Favorites

### Get My Favorites
```http
GET /api/v1/favorites?page=1
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "listing": {
        "id": 1,
        "title": "Modern 3BR Apartment",
        "price": 75000,
        "images": [ ... ],
        "average_rating": 4.7
      },
      "created_at": "2026-04-05T14:30:00.000000Z"
    }
  ],
  "meta": { ... }
}
```

### Toggle Favorite
```http
POST /api/v1/favorites/toggle
Authorization: Bearer {token}
Content-Type: application/json

{
  "listing_id": 1
}
```

**Response (200 OK):**
```json
{
  "message": "Listing added to favorites",
  "is_favorited": true
}
```

Or:

```json
{
  "message": "Listing removed from favorites",
  "is_favorited": false
}
```

---

## Wallet

### Get Wallet Balance
```http
GET /api/v1/wallet
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "balance": 125000.00,
  "pending_balance": 35000.00,
  "total_earned": 450000.00,
  "total_withdrawn": 325000.00,
  "currency": "LKR",
  "recent_transactions": [
    {
      "id": 1,
      "type": "credit",
      "amount": 71250.00,
      "description": "Payment for booking #5",
      "booking_id": 5,
      "status": "completed",
      "created_at": "2026-04-05T16:00:00.000000Z"
    },
    {
      "id": 2,
      "type": "debit",
      "amount": 50000.00,
      "description": "Payout to bank account",
      "payout_id": 3,
      "status": "completed",
      "created_at": "2026-04-04T10:30:00.000000Z"
    }
  ]
}
```

### Request Payout (Provider Only)
```http
POST /api/v1/wallet/payout
Authorization: Bearer {token}
Content-Type: application/json

{
  "amount": 50000,
  "bank_name": "Commercial Bank",
  "account_number": "1234567890",
  "account_holder": "Jane Provider",
  "branch": "Colombo Main"
}
```

**Response (201 Created):**
```json
{
  "message": "Payout request submitted successfully",
  "payout": {
    "id": 4,
    "amount": 50000.00,
    "status": "pending",
    "bank_details": {
      "bank_name": "Commercial Bank",
      "account_number": "****7890",
      "account_holder": "Jane Provider"
    },
    "estimated_processing": "1-3 business days",
    "created_at": "2026-04-06T14:00:00.000000Z"
  }
}
```

**Payout Rules:**
- Minimum: LKR 1,000
- Maximum: Available balance
- Processing time: 1-3 business days
- Admin approval required

---

## Conversations & Messages

### Get My Conversations
```http
GET /api/v1/conversations?page=1
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "listing": {
        "id": 1,
        "title": "Modern 3BR Apartment"
      },
      "participants": [
        {
          "id": 3,
          "name": "Alice Customer",
          "avatar_url": "..."
        },
        {
          "id": 5,
          "name": "Jane Provider",
          "avatar_url": "..."
        }
      ],
      "last_message": {
        "id": 15,
        "content": "Is the apartment still available?",
        "sender_id": 3,
        "created_at": "2026-04-06T15:30:00.000000Z"
      },
      "unread_count": 2,
      "updated_at": "2026-04-06T15:30:00.000000Z"
    }
  ],
  "meta": { ... }
}
```

### Get Single Conversation
```http
GET /api/v1/conversations/{id}
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "listing": { ... },
  "participants": [ ... ],
  "messages": {
    "data": [
      {
        "id": 14,
        "sender_id": 5,
        "content": "Yes, it's available from May 1st",
        "created_at": "2026-04-06T15:25:00.000000Z"
      },
      {
        "id": 15,
        "sender_id": 3,
        "content": "Is the apartment still available?",
        "created_at": "2026-04-06T15:30:00.000000Z"
      }
    ],
    "meta": { ... }
  }
}
```

### Create Conversation
```http
POST /api/v1/conversations
Authorization: Bearer {token}
Content-Type: application/json

{
  "listing_id": 1,
  "recipient_id": 5,
  "message": "Is the apartment still available?"
}
```

**Response (201 Created):**
```json
{
  "message": "Conversation created successfully",
  "conversation": { ... }
}
```

### Send Message
```http
POST /api/v1/conversations/{id}/messages
Authorization: Bearer {token}
Content-Type: application/json

{
  "content": "Yes, it's available from May 1st"
}
```

**Response (201 Created):**
```json
{
  "message": "Message sent successfully",
  "data": {
    "id": 16,
    "conversation_id": 1,
    "sender_id": 5,
    "content": "Yes, it's available from May 1st",
    "created_at": "2026-04-06T15:35:00.000000Z"
  }
}
```

**Note:** Sending a message triggers FCM push notification to recipient.

---

## Notifications

### Get Notifications
```http
GET /api/v1/notifications?page=1&unread_only=true
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "type": "booking_received",
      "title": "New Booking Received",
      "message": "Alice Customer booked your listing 'Modern 3BR Apartment'",
      "data": {
        "booking_id": 5,
        "listing_id": 1
      },
      "is_read": false,
      "created_at": "2026-04-06T10:00:00.000000Z"
    },
    {
      "id": 2,
      "type": "payment_received",
      "title": "Payment Received",
      "message": "LKR 71,250 credited to your wallet",
      "data": {
        "transaction_id": 1,
        "amount": 71250
      },
      "is_read": false,
      "created_at": "2026-04-05T16:00:00.000000Z"
    }
  ],
  "meta": {
    "unread_count": 5,
    "current_page": 1,
    "total": 23
  }
}
```

### Mark Notification as Read
```http
PUT /api/v1/notifications/{id}/read
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "message": "Notification marked as read"
}
```

### Mark All as Read
```http
POST /api/v1/notifications/mark-all-read
Authorization: Bearer {token}
```

---

## Taxi Rides

### Request Ride
```http
POST /api/v1/taxi/rides
Authorization: Bearer {token}
Content-Type: application/json

{
  "pickup_location": {
    "address": "Galle Face, Colombo 3",
    "latitude": 6.9271,
    "longitude": 79.8612
  },
  "dropoff_location": {
    "address": "One Galle Face, Colombo 2",
    "latitude": 6.9349,
    "longitude": 79.8474
  },
  "vehicle_type": "car",
  "notes": "Please bring vehicle AC"
}
```

**Response (201 Created):**
```json
{
  "message": "Ride requested successfully",
  "ride": {
    "id": 1,
    "customer_id": 3,
    "pickup_location": { ... },
    "dropoff_location": { ... },
    "estimated_distance": 3.2,
    "estimated_price": 450.00,
    "currency": "LKR",
    "status": "pending",
    "created_at": "2026-04-06T16:00:00.000000Z"
  }
}
```

### Get My Rides
```http
GET /api/v1/taxi/rides?status=active&page=1
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "customer": { ... },
      "driver": {
        "id": 7,
        "name": "Kumar Driver",
        "phone": "+94771234567",
        "vehicle": {
          "type": "car",
          "model": "Toyota Axio",
          "plate_number": "WP CAR-1234"
        },
        "rating": 4.9
      },
      "pickup_location": { ... },
      "dropoff_location": { ... },
      "estimated_price": 450.00,
      "final_price": 450.00,
      "distance": 3.2,
      "status": "completed",
      "started_at": "2026-04-06T16:05:00.000000Z",
      "completed_at": "2026-04-06T16:20:00.000000Z"
    }
  ],
  "meta": { ... }
}
```

### Cancel Ride
```http
DELETE /api/v1/taxi/rides/{id}
Authorization: Bearer {token}
```

---

## KYC Verification

### Submit KYC Documents (Provider Only)
```http
POST /api/v1/kyc
Authorization: Bearer {token}
Content-Type: multipart/form-data

document_type=national_id
document_number=123456789V
front_image=[file]
back_image=[file]
selfie=[file]
```

**Response (201 Created):**
```json
{
  "message": "KYC documents submitted successfully",
  "kyc": {
    "id": 1,
    "user_id": 5,
    "status": "pending",
    "document_type": "national_id",
    "submitted_at": "2026-04-06T17:00:00.000000Z",
    "estimated_review_time": "24-48 hours"
  }
}
```

**KYC Status Values:**
- `pending` - Under review
- `approved` - Verified
- `rejected` - Failed verification
- `expired` - Needs renewal

---

## Admin Endpoints

**Base Path:** `/api/v1/admin`  
**Required Role:** `admin`

### Dashboard Statistics
```http
GET /api/v1/admin/dashboard
Authorization: Bearer {admin_token}
```

**Response (200 OK):**
```json
{
  "stats": {
    "total_users": 1247,
    "total_listings": 534,
    "total_bookings": 892,
    "total_revenue": 12450000.00,
    "active_rides": 15,
    "pending_kyc": 23
  },
  "recent_activity": [ ... ],
  "revenue_chart": {
    "labels": ["Jan", "Feb", "Mar", "Apr"],
    "data": [2500000, 3200000, 2800000, 3950000]
  }
}
```

### Manage Users
```http
GET /api/v1/admin/users?page=1&role=provider&status=verified
```

```http
PUT /api/v1/admin/users/{id}
{
  "is_verified": true,
  "status": "active"
}
```

```http
DELETE /api/v1/admin/users/{id}
```

### Manage Listings
```http
GET /api/v1/admin/listings?page=1&status=pending
```

```http
PUT /api/v1/admin/listings/{id}
{
  "is_approved": true,
  "is_featured": true
}
```

### Manage Bookings
```http
GET /api/v1/admin/bookings?page=1&status=disputed
```

```http
PUT /api/v1/admin/bookings/{id}
{
  "admin_notes": "Resolved - full refund issued"
}
```

### Manage Payments
```http
GET /api/v1/admin/payments?page=1&status=pending
```

### Manage Categories
```http
POST /api/v1/admin/categories
{
  "name": "Event Services",
  "slug": "event-services",
  "icon": "calendar",
  "is_active": true
}
```

### Manage Platform Config
```http
GET /api/v1/admin/platform-config
```

```http
PUT /api/v1/admin/platform-config
{
  "platform_fee_percentage": 5.0,
  "min_payout_amount": 1000,
  "currency": "LKR",
  "payment_gateway": "payhere"
}
```

### Manage Site Pages
```http
POST /api/v1/admin/pages
{
  "title": "Privacy Policy",
  "slug": "privacy",
  "content": "<p>Privacy policy content...</p>",
  "is_published": true
}
```

### Generate Reports
```http
POST /api/v1/admin/reports
{
  "type": "revenue",
  "start_date": "2026-01-01",
  "end_date": "2026-03-31",
  "format": "pdf"
}
```

---

## Error Handling

### Error Response Format
```json
{
  "message": "Human-readable error message",
  "errors": {
    "field_name": [
      "Specific validation error"
    ]
  }
}
```

### HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Resource retrieved successfully |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |

### Common Error Examples

**Validation Error (422):**
```json
{
  "message": "The given data was invalid.",
  "errors": {
    "email": [
      "The email has already been taken."
    ],
    "password": [
      "The password must be at least 8 characters."
    ]
  }
}
```

**Authentication Error (401):**
```json
{
  "message": "Unauthenticated."
}
```

**Authorization Error (403):**
```json
{
  "message": "This action is unauthorized."
}
```

**Not Found (404):**
```json
{
  "message": "Listing not found."
}
```

**Rate Limit (429):**
```json
{
  "message": "Too many requests. Please try again later.",
  "retry_after": 60
}
```

---

## Rate Limiting

**Limits:**
- Authentication endpoints: 5 requests/minute
- General API: 60 requests/minute
- Search endpoints: 30 requests/minute
- Admin endpoints: 100 requests/minute

**Headers:**
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1712420400
```

---

## Pagination

All list endpoints support pagination with consistent format:

**Request:**
```
GET /api/v1/listings?page=2&per_page=20
```

**Response Meta:**
```json
{
  "data": [ ... ],
  "meta": {
    "current_page": 2,
    "last_page": 10,
    "per_page": 20,
    "total": 198,
    "from": 21,
    "to": 40
  },
  "links": {
    "first": "https://api.pearlhub.lk/api/v1/listings?page=1",
    "last": "https://api.pearlhub.lk/api/v1/listings?page=10",
    "prev": "https://api.pearlhub.lk/api/v1/listings?page=1",
    "next": "https://api.pearlhub.lk/api/v1/listings?page=3"
  }
}
```

---

**For database schema details, see:** `docs/DATABASE_SCHEMA.md`  
**For deployment guide, see:** `docs/deployment-contabo.md`  
**For mobile app docs, see:** `docs/MOBILE_APP.md`  
**For web app docs, see:** `docs/WEB_APP.md`
