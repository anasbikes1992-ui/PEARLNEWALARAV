import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../config/app_config.dart';
import '../error/app_exception.dart';

class ApiClient {
  final Dio _dio;
  final FlutterSecureStorage _storage;

  ApiClient({FlutterSecureStorage? storage})
      : _storage = storage ?? const FlutterSecureStorage(),
        _dio = Dio(BaseOptions(
          baseUrl: AppConfig.apiBaseUrl,
          connectTimeout: const Duration(seconds: 15),
          receiveTimeout: const Duration(seconds: 15),
          headers: {'Accept': 'application/json'},
        )) {
    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _storage.read(key: 'auth_token');
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        handler.next(options);
      },
      onError: (e, handler) {
        handler.next(e);
      },
    ));
  }

  Future<void> setToken(String token) => _storage.write(key: 'auth_token', value: token);
  Future<void> clearToken() => _storage.delete(key: 'auth_token');
  Future<String?> getToken() => _storage.read(key: 'auth_token');

  Future<Map<String, dynamic>> _req(
    String method,
    String path, {
    Map<String, dynamic>? data,
    Map<String, dynamic>? query,
  }) async {
    try {
      final response = await _dio.request(
        path,
        data: data,
        queryParameters: query,
        options: Options(method: method),
      );
      return response.data is Map<String, dynamic>
          ? response.data as Map<String, dynamic>
          : {'data': response.data};
    } on DioException catch (e) {
      final body = e.response?.data;
      final msg = body is Map ? (body['message'] ?? e.message) : e.message;
      final errors = body is Map ? body['errors'] as Map<String, dynamic>? : null;
      throw AppException(
        msg?.toString() ?? 'Network error',
        statusCode: e.response?.statusCode,
        errors: errors,
      );
    }
  }

  // ── Auth ──
  Future<Map<String, dynamic>> login(String email, String password) =>
      _req('POST', '/auth/login', data: {'email': email, 'password': password});

  Future<Map<String, dynamic>> register(Map<String, dynamic> data) =>
      _req('POST', '/auth/register', data: data);

  Future<Map<String, dynamic>> getMe() => _req('GET', '/auth/me');

  Future<void> logout() => _req('POST', '/auth/logout');

  Future<Map<String, dynamic>> updateProfile(Map<String, dynamic> data) =>
      _req('PUT', '/auth/profile', data: data);

  // ── Categories ──
  Future<Map<String, dynamic>> getCategories() => _req('GET', '/categories');

  // ── Listings ──
  Future<Map<String, dynamic>> getListings({Map<String, dynamic>? query}) =>
      _req('GET', '/listings', query: query);

  Future<Map<String, dynamic>> getListing(int id) => _req('GET', '/listings/$id');

  Future<Map<String, dynamic>> createListing(Map<String, dynamic> data) =>
      _req('POST', '/listings', data: data);

  Future<Map<String, dynamic>> updateListing(int id, Map<String, dynamic> data) =>
      _req('PUT', '/listings/$id', data: data);

  Future<Map<String, dynamic>> deleteListing(int id) => _req('DELETE', '/listings/$id');

  // ── Bookings ──
  Future<Map<String, dynamic>> getBookings({Map<String, dynamic>? query}) =>
      _req('GET', '/bookings', query: query);

  Future<Map<String, dynamic>> getBooking(int id) => _req('GET', '/bookings/$id');

  Future<Map<String, dynamic>> createBooking(Map<String, dynamic> data) =>
      _req('POST', '/bookings', data: data);

  Future<Map<String, dynamic>> cancelBooking(int id) =>
      _req('PUT', '/bookings/$id', data: {'status': 'cancelled'});

  // ── Reviews ──
  Future<Map<String, dynamic>> getListingReviews(int listingId) =>
      _req('GET', '/listings/$listingId/reviews');

  Future<Map<String, dynamic>> createReview(Map<String, dynamic> data) =>
      _req('POST', '/reviews', data: data);

  // ── Favorites ──
  Future<Map<String, dynamic>> getFavorites() => _req('GET', '/favorites');

  Future<Map<String, dynamic>> toggleFavorite(int listingId) =>
      _req('POST', '/favorites', data: {'listing_id': listingId});

  // ── Wallet ──
  Future<Map<String, dynamic>> getWallet() => _req('GET', '/wallet');

  Future<Map<String, dynamic>> requestPayout(double amount) =>
      _req('POST', '/wallet/payout', data: {'amount': amount});

  // ── Conversations ──
  Future<Map<String, dynamic>> getConversations() => _req('GET', '/conversations');

  Future<Map<String, dynamic>> getConversation(int id) => _req('GET', '/conversations/$id');

  Future<Map<String, dynamic>> createConversation(int recipientId) =>
      _req('POST', '/conversations', data: {'recipient_id': recipientId});

  // ── Messages ──
  Future<Map<String, dynamic>> getMessages(int conversationId) =>
      _req('GET', '/messages', query: {'conversation_id': conversationId});

  Future<Map<String, dynamic>> sendMessage(int conversationId, String body) =>
      _req('POST', '/messages', data: {'conversation_id': conversationId, 'body': body});

  // ── Notifications ──
  Future<Map<String, dynamic>> getNotifications() => _req('GET', '/notifications');

  Future<Map<String, dynamic>> markNotificationRead(int id) =>
      _req('PUT', '/notifications/$id/read');

  // ── Taxi / Rides ──
  Future<Map<String, dynamic>> requestRide(Map<String, dynamic> data) =>
      _req('POST', '/rides', data: data);

  Future<Map<String, dynamic>> getRides() => _req('GET', '/rides');

  Future<Map<String, dynamic>> getRide(int id) => _req('GET', '/rides/$id');

  Future<Map<String, dynamic>> cancelRide(int id) =>
      _req('PUT', '/rides/$id', data: {'status': 'cancelled'});

  // ── KYC ──
  Future<Map<String, dynamic>> submitKyc(Map<String, dynamic> data) =>
      _req('POST', '/kyc', data: data);
}

