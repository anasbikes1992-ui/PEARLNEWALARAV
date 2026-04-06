class AppConfig {
  // Coolify Server API URL
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://84.247.149.182:8000/api/v1',
  );
  
  // Supabase Configuration
  static const String supabaseUrl = 'https://imjtsrvegidosavtxmtp.supabase.co';
  static const String supabaseAnonKey = 'sb_publishable_rD3QmScswbH0R_xhoHIDJA_S7M4ckma';
}
