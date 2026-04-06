import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/router/app_router.dart';
import 'core/theme.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ProviderScope(child: PearlHubApp()));
}

class PearlHubApp extends StatelessWidget {
  const PearlHubApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'PearlHub Pro',
      theme: pearlTheme,
      debugShowCheckedModeBanner: false,
      routerConfig: appRouter,
    );
  }
}
