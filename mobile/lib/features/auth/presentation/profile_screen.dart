import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/di/providers.dart';
import '../../../core/theme.dart';
import '../../../core/models.dart';
import '../../../core/error/app_exception.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  bool _editing = false;
  late TextEditingController _nameCtl;
  late TextEditingController _phoneCtl;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _nameCtl = TextEditingController();
    _phoneCtl = TextEditingController();
  }

  @override
  void dispose() {
    _nameCtl.dispose();
    _phoneCtl.dispose();
    super.dispose();
  }

  void _startEditing(User user) {
    _nameCtl.text = user.name;
    _phoneCtl.text = user.phone ?? '';
    setState(() => _editing = true);
  }

  Future<void> _save() async {
    setState(() => _saving = true);
    try {
      await ref.read(apiClientProvider).updateProfile({
        'name': _nameCtl.text.trim(),
        'phone': _phoneCtl.text.trim(),
      });
      await ref.read(authProvider.notifier).refreshUser();
      setState(() => _editing = false);
    } on AppException catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);

    if (auth.status != AuthStatus.authenticated || auth.user == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Profile')),
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text('Please sign in to view your profile'),
              const SizedBox(height: 16),
              ElevatedButton(onPressed: () => context.go('/login'), child: const Text('Sign In')),
            ],
          ),
        ),
      );
    }

    final user = auth.user!;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile'),
        actions: [
          IconButton(icon: const Icon(Icons.notifications_outlined), onPressed: () => context.go('/notifications')),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            // Avatar
            CircleAvatar(
              radius: 48,
              backgroundColor: kPrimary.withValues(alpha: 0.1),
              backgroundImage: user.avatar != null ? NetworkImage(user.avatar!) : null,
              child: user.avatar == null ? Text(user.name[0].toUpperCase(), style: const TextStyle(fontSize: 32, color: kPrimary)) : null,
            ),
            const SizedBox(height: 12),
            if (!_editing) ...[
              Text(user.name, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Text(user.email, style: const TextStyle(color: kTextMuted)),
              if (user.phone != null) ...[
                const SizedBox(height: 2),
                Text(user.phone!, style: const TextStyle(color: kTextMuted)),
              ],
              const SizedBox(height: 4),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                decoration: BoxDecoration(color: kAccent.withValues(alpha: 0.15), borderRadius: BorderRadius.circular(20)),
                child: Text(user.role.toUpperCase(), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: kAccent)),
              ),
              const SizedBox(height: 24),
              ElevatedButton.icon(
                onPressed: () => _startEditing(user),
                icon: const Icon(Icons.edit),
                label: const Text('Edit Profile'),
              ),
            ] else ...[
              const SizedBox(height: 16),
              TextField(controller: _nameCtl, decoration: const InputDecoration(labelText: 'Name')),
              const SizedBox(height: 12),
              TextField(controller: _phoneCtl, decoration: const InputDecoration(labelText: 'Phone')),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(onPressed: () => setState(() => _editing = false), child: const Text('Cancel')),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: ElevatedButton(
                      onPressed: _saving ? null : _save,
                      child: _saving ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)) : const Text('Save'),
                    ),
                  ),
                ],
              ),
            ],

            const SizedBox(height: 32),
            const Divider(),

            // Quick links
            _MenuTile(icon: Icons.account_balance_wallet, label: 'Wallet', onTap: () => context.go('/wallet')),
            _MenuTile(icon: Icons.local_taxi, label: 'Book a Ride', onTap: () => context.go('/taxi')),
            _MenuTile(icon: Icons.history, label: 'My Bookings', onTap: () => context.go('/bookings')),
            _MenuTile(icon: Icons.favorite, label: 'Favorites', onTap: () => context.go('/favorites')),

            const Divider(),
            _MenuTile(
              icon: Icons.logout,
              label: 'Sign Out',
              color: Colors.red,
              onTap: () async {
                await ref.read(authProvider.notifier).logout();
                if (context.mounted) context.go('/');
              },
            ),
          ],
        ),
      ),
    );
  }
}

class _MenuTile extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final Color? color;

  const _MenuTile({required this.icon, required this.label, required this.onTap, this.color});

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(icon, color: color ?? kPrimary),
      title: Text(label, style: TextStyle(color: color)),
      trailing: const Icon(Icons.chevron_right, color: kTextMuted),
      onTap: onTap,
    );
  }
}
