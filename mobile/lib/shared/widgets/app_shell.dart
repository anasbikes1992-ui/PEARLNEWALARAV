import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/di/providers.dart';
import '../../core/theme.dart';

class AppShell extends ConsumerWidget {
  final Widget child;

  const AppShell({super.key, required this.child});

  static const _tabs = [
    _Tab(icon: Icons.explore, label: 'Explore', path: '/'),
    _Tab(icon: Icons.calendar_today, label: 'Bookings', path: '/bookings'),
    _Tab(icon: Icons.favorite_border, label: 'Favorites', path: '/favorites'),
    _Tab(icon: Icons.chat_bubble_outline, label: 'Messages', path: '/messages'),
    _Tab(icon: Icons.person_outline, label: 'Profile', path: '/profile'),
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authProvider);
    final location = GoRouterState.of(context).uri.toString();
    int currentIndex = _tabs.indexWhere((t) => location.startsWith(t.path) && t.path != '/' || t.path == '/' && location == '/');
    if (currentIndex < 0) currentIndex = 0;

    return Scaffold(
      body: child,
      bottomNavigationBar: NavigationBar(
        selectedIndex: currentIndex,
        backgroundColor: Colors.white,
        indicatorColor: kPrimary.withValues(alpha: 0.1),
        onDestinationSelected: (i) {
          final path = _tabs[i].path;
          if (path == '/profile' && auth.status != AuthStatus.authenticated) {
            context.go('/login');
          } else {
            context.go(path);
          }
        },
        destinations: _tabs
            .map((t) => NavigationDestination(icon: Icon(t.icon), label: t.label))
            .toList(),
      ),
    );
  }
}

class _Tab {
  final IconData icon;
  final String label;
  final String path;
  const _Tab({required this.icon, required this.label, required this.path});
}
