export interface Listing {
  id: number;
  user_id: number;
  category_id: number | null;
  title: string;
  description: string;
  price: string;
  currency: string;
  latitude: string;
  longitude: string;
  address: string;
  city: string;
  district: string;
  images: string[];
  tags: string[];
  amenities: string[];
  rules: string[];
  max_guests: number;
  is_instant_book: boolean;
  is_active: boolean;
  avg_rating: string;
  review_count: number;
  created_at: string;
  updated_at: string;
  provider?: User;
  category?: Category;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  avatar_url: string | null;
  nic: string | null;
  balance: string;
  pearl_points: number;
  membership_type: string;
  verified: boolean;
  suspension_until: string | null;
  created_at: string;
}

export interface Booking {
  id: string;
  customer_id: number;
  listing_id: number;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: string;
  platform_fee: string;
  provider_earning: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'refunded';
  special_requests: string | null;
  created_at: string;
  customer?: User;
  listing?: Listing;
}

export interface Review {
  id: number;
  reviewer_id: number;
  reviewee_id: number;
  listing_id: number;
  booking_id: string;
  rating: number;
  comment: string | null;
  response: string | null;
  created_at: string;
  reviewer?: User;
}

export interface Category {
  id: number;
  name: Record<string, string>;
  slug: string;
  icon: string | null;
}

export interface Conversation {
  id: string;
  created_at: string;
  participants?: User[];
  last_message?: Message;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: number;
  body: string;
  read_at: string | null;
  created_at: string;
  sender?: User;
}

export interface TaxiRide {
  id: string;
  passenger_id: number;
  driver_id: number | null;
  vehicle_id: number | null;
  pickup_lat: string;
  pickup_lng: string;
  pickup_address: string;
  dropoff_lat: string;
  dropoff_lng: string;
  dropoff_address: string;
  estimated_fare: string;
  final_fare: string | null;
  status: 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  created_at: string;
}

export interface Vehicle {
  id: number;
  driver_id: number;
  make: string;
  model: string;
  year: number;
  plate_number: string;
  color: string;
  type: string;
  created_at: string;
}

export interface WalletData {
  balance: string;
  pearl_points: number;
  transactions: WalletTransaction[];
}

export interface WalletTransaction {
  id: number;
  type: string;
  amount: string;
  description: string;
  created_at: string;
}

export interface Notification {
  id: string;
  type: string;
  data: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

export interface PayoutRequest {
  id: number;
  user_id: number;
  amount: string;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason: string | null;
  created_at: string;
  user?: User;
}

export interface KycDocument {
  id: number;
  user_id: number;
  document_type: string;
  document_url: string;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason: string | null;
  reviewed_at: string | null;
  created_at: string;
  user?: User;
}

export interface SitePage {
  id: number;
  slug: string;
  title: Record<string, string>;
  content: Record<string, string>;
  is_published: boolean;
}

export interface PlatformConfig {
  id: number;
  key: string;
  value: unknown;
}

export interface Dispute {
  id: number;
  booking_id: string;
  reporter_id: number;
  reason: string;
  status: 'open' | 'investigating' | 'resolved' | 'dismissed';
  resolution_note: string | null;
  created_at: string;
  booking?: Booking;
  reporter?: User;
}

export interface Promo {
  id: number;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: string;
  min_order: string | null;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface DashboardStats {
  total_users: number;
  total_listings: number;
  total_bookings: number;
  total_rides: number;
  pending_payouts: number;
  revenue_total: string;
  users_by_role: { customers: number; providers: number; drivers: number };
  recent_bookings: Booking[];
}
