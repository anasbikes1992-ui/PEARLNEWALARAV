import type {
  Listing, User, Booking, Review, Category, Conversation, Message,
  WalletData, Notification, TaxiRide, Vehicle, Promo, PayoutRequest,
  KycDocument, SitePage, PlatformConfig, Dispute, DashboardStats,
  PaginatedResponse, ApiResponse,
} from '@/types/listing';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000/api/v1';

function getToken(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

async function request<T>(path: string, method: HttpMethod = 'GET', body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new ApiError(response.status, errorBody.message ?? `Request failed: ${response.status}`, errorBody.errors);
  }

  return response.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string[]>,
  ) {
    super(message);
  }
}

export const apiClient = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', 'POST', { email, password }),
  register: (name: string, email: string, password: string) =>
    request<{ token: string; user: User }>('/auth/register', 'POST', { name, email, password }),
  logout: () => request('/auth/logout', 'POST'),
  getMe: () => request<User>('/auth/me'),
  updateProfile: (data: Partial<Pick<User, 'name' | 'phone' | 'avatar_url'>>) =>
    request<ApiResponse<User>>('/auth/profile', 'PUT', data),

  // Listings
  getListings: (page = 1) => request<PaginatedResponse<Listing>>(`/listings?page=${page}`),
  getListing: (id: number) => request<{ data: Listing }>(`/listings/${id}`),
  createListing: (data: Partial<Listing>) => request<Listing>('/listings', 'POST', data),
  updateListing: (id: number, data: Partial<Listing>) => request<Listing>(`/listings/${id}`, 'PUT', data),
  deleteListing: (id: number) => request(`/listings/${id}`, 'DELETE'),

  // Categories
  getCategories: () => request<ApiResponse<Category[]>>('/categories'),

  // Reviews
  getListingReviews: (listingId: number, page = 1) =>
    request<PaginatedResponse<Review>>(`/listings/${listingId}/reviews?page=${page}`),
  createReview: (data: { booking_id: string; reviewee_id: number; listing_id: number; rating: number; comment?: string }) =>
    request<Review>('/reviews', 'POST', data),

  // Bookings
  getBookings: (page = 1) => request<PaginatedResponse<Booking>>(`/bookings?page=${page}`),
  getBooking: (id: string) => request<{ data: Booking }>(`/bookings/${id}`),
  createBooking: (data: { listing_id: number; check_in: string; check_out: string; guests: number; special_requests?: string }) =>
    request<Booking>('/bookings', 'POST', data),
  cancelBooking: (id: string) => request(`/bookings/${id}`, 'DELETE'),

  // Payments
  createPaymentSession: (data: { booking_id: string; amount: number }) =>
    request('/payments/create-session', 'POST', data),

  // Wallet
  getWallet: () => request<WalletData>('/wallet'),
  requestPayout: (amount: number) => request('/wallet/payout-requests', 'POST', { amount }),

  // Favorites
  getFavorites: () => request<{ data: Listing[] }>('/favorites'),
  addFavorite: (listingId: number) => request(`/favorites/${listingId}`, 'POST'),
  removeFavorite: (listingId: number) => request(`/favorites/${listingId}`, 'DELETE'),

  // Conversations & Messages
  getConversations: () => request<PaginatedResponse<Conversation>>('/conversations'),
  getConversation: (id: string) => request<{ data: Conversation }>(`/conversations/${id}`),
  createConversation: (participantId: number) =>
    request<Conversation>('/conversations', 'POST', { participant_id: participantId }),
  getMessages: (conversationId: string) =>
    request<PaginatedResponse<Message>>(`/messages?conversation_id=${conversationId}`),
  sendMessage: (conversationId: string, body: string) =>
    request<Message>('/messages', 'POST', { conversation_id: conversationId, body }),

  // Notifications
  getNotifications: () => request<Notification[]>('/notifications'),
  markNotificationRead: (id: string) => request(`/notifications/${id}/read`, 'PATCH'),

  // Rides
  getRides: (page = 1) => request<PaginatedResponse<TaxiRide>>(`/rides?page=${page}`),
  createRide: (data: Partial<TaxiRide>) => request<TaxiRide>('/rides', 'POST', data),
  updateRide: (id: string, data: Partial<TaxiRide>) => request<TaxiRide>(`/rides/${id}`, 'PUT', data),

  // Vehicles
  getVehicles: () => request<PaginatedResponse<Vehicle>>('/vehicles'),
  createVehicle: (data: Partial<Vehicle>) => request<Vehicle>('/vehicles', 'POST', data),

  // KYC
  submitKyc: (data: { document_type: string; document_url: string }) =>
    request('/kyc/documents', 'POST', data),
  getKycStatus: () => request<{ data: KycDocument[] }>('/kyc/status'),

  // Promos
  getPromos: () => request<PaginatedResponse<Promo>>('/promos'),

  // ─── Admin ──────────────────────────────────────────
  admin: {
    getDashboard: () => request<ApiResponse<DashboardStats>>('/admin/dashboard'),

    getUsers: (params?: { page?: number; role?: string; search?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.role) qs.set('role', params.role);
      if (params?.search) qs.set('search', params.search);
      return request<PaginatedResponse<User>>(`/admin/users?${qs}`);
    },
    getUser: (id: number) => request<ApiResponse<User>>(`/admin/users/${id}`),
    updateUser: (id: number, data: Partial<User>) => request<ApiResponse<User>>(`/admin/users/${id}`, 'PUT', data),
    suspendUser: (id: number, until: string, reason: string) =>
      request(`/admin/users/${id}/suspend`, 'POST', { until, reason }),
    unsuspendUser: (id: number) => request(`/admin/users/${id}/unsuspend`, 'POST'),

    getBookings: (params?: { page?: number; status?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.status) qs.set('status', params.status);
      return request<PaginatedResponse<Booking>>(`/admin/bookings?${qs}`);
    },
    updateBooking: (id: string, data: { status: string; admin_note?: string }) =>
      request<ApiResponse<Booking>>(`/admin/bookings/${id}`, 'PUT', data),

    getDisputes: (params?: { page?: number; status?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.status) qs.set('status', params.status);
      return request<PaginatedResponse<Dispute>>(`/admin/disputes?${qs}`);
    },
    updateDispute: (id: number, data: { status: string; resolution_note?: string }) =>
      request<ApiResponse<Dispute>>(`/admin/disputes/${id}`, 'PUT', data),

    getPayouts: (params?: { page?: number; status?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.status) qs.set('status', params.status);
      return request<PaginatedResponse<PayoutRequest>>(`/admin/payouts?${qs}`);
    },
    approvePayout: (id: number) => request(`/admin/payouts/${id}/approve`, 'POST'),
    rejectPayout: (id: number, reason: string) =>
      request(`/admin/payouts/${id}/reject`, 'POST', { reason }),

    getKycDocuments: (params?: { page?: number; status?: string }) => {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.status) qs.set('status', params.status);
      return request<PaginatedResponse<KycDocument>>(`/admin/kyc?${qs}`);
    },
    approveKyc: (id: number) => request(`/admin/kyc/${id}/approve`, 'POST'),
    rejectKyc: (id: number, reason: string) =>
      request(`/admin/kyc/${id}/reject`, 'POST', { reason }),

    getSitePages: () => request<ApiResponse<SitePage[]>>('/admin/site-pages'),
    createSitePage: (data: Partial<SitePage>) => request<ApiResponse<SitePage>>('/admin/site-pages', 'POST', data),
    updateSitePage: (id: number, data: Partial<SitePage>) =>
      request<ApiResponse<SitePage>>(`/admin/site-pages/${id}`, 'PUT', data),
    deleteSitePage: (id: number) => request(`/admin/site-pages/${id}`, 'DELETE'),

    getConfigs: () => request<ApiResponse<PlatformConfig[]>>('/admin/config'),
    updateConfig: (id: number, value: unknown) =>
      request<ApiResponse<PlatformConfig>>(`/admin/config/${id}`, 'PUT', { value }),
  },
};
