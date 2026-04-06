import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../network/api_client.dart';
import '../models.dart';
import '../error/app_exception.dart';

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

// ── Auth State ──
enum AuthStatus { initial, loading, authenticated, unauthenticated }

class AuthState {
  final AuthStatus status;
  final User? user;
  final String? error;

  const AuthState({this.status = AuthStatus.initial, this.user, this.error});

  AuthState copyWith({AuthStatus? status, User? user, String? error}) => AuthState(
        status: status ?? this.status,
        user: user ?? this.user,
        error: error,
      );
}

class AuthNotifier extends StateNotifier<AuthState> {
  final ApiClient _api;

  AuthNotifier(this._api) : super(const AuthState()) {
    _init();
  }

  Future<void> _init() async {
    final token = await _api.getToken();
    if (token == null) {
      state = state.copyWith(status: AuthStatus.unauthenticated);
      return;
    }
    try {
      final res = await _api.getMe();
      final user = User.fromJson(res['data'] ?? res['user'] ?? res);
      state = state.copyWith(status: AuthStatus.authenticated, user: user);
    } catch (_) {
      await _api.clearToken();
      state = state.copyWith(status: AuthStatus.unauthenticated);
    }
  }

  Future<void> login(String email, String password) async {
    state = state.copyWith(status: AuthStatus.loading, error: null);
    try {
      final res = await _api.login(email, password);
      final token = res['token']?.toString() ?? res['data']?['token']?.toString() ?? '';
      await _api.setToken(token);
      final userData = res['user'] ?? res['data']?['user'] ?? res['data'];
      final user = User.fromJson(userData as Map<String, dynamic>);
      state = state.copyWith(status: AuthStatus.authenticated, user: user);
    } on AppException catch (e) {
      state = state.copyWith(status: AuthStatus.unauthenticated, error: e.message);
    }
  }

  Future<void> register(Map<String, dynamic> data) async {
    state = state.copyWith(status: AuthStatus.loading, error: null);
    try {
      final res = await _api.register(data);
      final token = res['token']?.toString() ?? res['data']?['token']?.toString() ?? '';
      await _api.setToken(token);
      final userData = res['user'] ?? res['data']?['user'] ?? res['data'];
      final user = User.fromJson(userData as Map<String, dynamic>);
      state = state.copyWith(status: AuthStatus.authenticated, user: user);
    } on AppException catch (e) {
      state = state.copyWith(status: AuthStatus.unauthenticated, error: e.message);
    }
  }

  Future<void> logout() async {
    try {
      await _api.logout();
    } catch (_) {}
    await _api.clearToken();
    state = const AuthState(status: AuthStatus.unauthenticated);
  }

  Future<void> refreshUser() async {
    try {
      final res = await _api.getMe();
      final user = User.fromJson(res['data'] ?? res['user'] ?? res);
      state = state.copyWith(user: user);
    } catch (_) {}
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>(
  (ref) => AuthNotifier(ref.read(apiClientProvider)),
);

