import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/di/providers.dart';
import '../../../core/models.dart';
import '../../../core/theme.dart';
import '../../../shared/widgets/common.dart';
import 'package:timeago/timeago.dart' as timeago;

class NotificationsScreen extends ConsumerStatefulWidget {
  const NotificationsScreen({super.key});

  @override
  ConsumerState<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends ConsumerState<NotificationsScreen> {
  List<AppNotification> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await ref.read(apiClientProvider).getNotifications();
      final list = (res['data'] as List<dynamic>?) ?? [];
      setState(() {
        _items = list.map((e) => AppNotification.fromJson(e as Map<String, dynamic>)).toList();
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  Future<void> _markRead(int id, int index) async {
    await ref.read(apiClientProvider).markNotificationRead(id);
    setState(() {
      _items[index] = AppNotification(
        id: _items[index].id,
        type: _items[index].type,
        title: _items[index].title,
        body: _items[index].body,
        isRead: true,
        createdAt: _items[index].createdAt,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _items.isEmpty
              ? const EmptyState(icon: Icons.notifications_none, title: 'No notifications')
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView.separated(
                    padding: const EdgeInsets.all(8),
                    itemCount: _items.length,
                    separatorBuilder: (_, __) => const Divider(height: 1),
                    itemBuilder: (_, i) {
                      final n = _items[i];
                      return ListTile(
                        leading: CircleAvatar(
                          backgroundColor: n.isRead ? kSurface : kPrimary.withValues(alpha: 0.1),
                          child: Icon(
                            n.isRead ? Icons.notifications_none : Icons.notifications_active,
                            color: n.isRead ? kTextMuted : kPrimary,
                          ),
                        ),
                        title: Text(n.title, style: TextStyle(fontWeight: n.isRead ? FontWeight.normal : FontWeight.w600)),
                        subtitle: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (n.body != null) Text(n.body!, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13)),
                            Text(
                              n.createdAt.isNotEmpty ? timeago.format(DateTime.tryParse(n.createdAt) ?? DateTime.now()) : '',
                              style: const TextStyle(fontSize: 11, color: kTextMuted),
                            ),
                          ],
                        ),
                        trailing: n.isRead ? null : const CircleAvatar(radius: 5, backgroundColor: kPrimary),
                        onTap: n.isRead ? null : () => _markRead(n.id, i),
                      );
                    },
                  ),
                ),
    );
  }
}
