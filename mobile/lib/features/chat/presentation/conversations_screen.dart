import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/di/providers.dart';
import '../../../core/models.dart';
import '../../../core/theme.dart';
import '../../../shared/widgets/common.dart';
import 'package:timeago/timeago.dart' as timeago;

class ConversationsScreen extends ConsumerStatefulWidget {
  const ConversationsScreen({super.key});

  @override
  ConsumerState<ConversationsScreen> createState() => _ConversationsScreenState();
}

class _ConversationsScreenState extends ConsumerState<ConversationsScreen> {
  List<Conversation> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await ref.read(apiClientProvider).getConversations();
      final list = (res['data'] as List<dynamic>?) ?? [];
      setState(() {
        _items = list.map((e) => Conversation.fromJson(e as Map<String, dynamic>)).toList();
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Messages')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _items.isEmpty
              ? const EmptyState(icon: Icons.chat_bubble_outline, title: 'No conversations', subtitle: 'Start a chat from a listing page')
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView.separated(
                    itemCount: _items.length,
                    separatorBuilder: (_, __) => const Divider(height: 1, indent: 72),
                    itemBuilder: (_, i) {
                      final c = _items[i];
                      final name = c.otherUser?.name ?? 'User';
                      return ListTile(
                        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                        leading: CircleAvatar(
                          backgroundColor: kPrimary,
                          child: Text(name.isNotEmpty ? name[0].toUpperCase() : '?', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600)),
                        ),
                        title: Row(children: [
                          Expanded(child: Text(name, style: const TextStyle(fontWeight: FontWeight.w600))),
                          if (c.updatedAt != null)
                            Text(
                              timeago.format(DateTime.tryParse(c.updatedAt!) ?? DateTime.now(), locale: 'en_short'),
                              style: const TextStyle(fontSize: 12, color: kTextMuted),
                            ),
                        ]),
                        subtitle: c.lastMessage != null
                            ? Text(c.lastMessage!, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: kTextMuted, fontSize: 13))
                            : null,
                        trailing: c.unreadCount > 0
                            ? CircleAvatar(radius: 10, backgroundColor: kPrimary, child: Text('${c.unreadCount}', style: const TextStyle(color: Colors.white, fontSize: 11)))
                            : null,
                        onTap: () => context.push('/messages/${c.id}'),
                      );
                    },
                  ),
                ),
    );
  }
}
