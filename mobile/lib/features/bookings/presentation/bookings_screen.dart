import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/di/providers.dart';
import '../../../core/models.dart';
import '../../../core/theme.dart';
import '../../../shared/widgets/common.dart';

class BookingsScreen extends ConsumerStatefulWidget {
  const BookingsScreen({super.key});

  @override
  ConsumerState<BookingsScreen> createState() => _BookingsScreenState();
}

class _BookingsScreenState extends ConsumerState<BookingsScreen> with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  List<Booking> _all = [];
  bool _loading = true;

  static const _statuses = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: _statuses.length, vsync: this);
    _load();
  }

  @override
  void dispose() {
    _tabs.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final res = await ref.read(apiClientProvider).getBookings();
      final list = (res['data'] as List<dynamic>?) ?? [];
      setState(() {
        _all = list.map((e) => Booking.fromJson(e as Map<String, dynamic>)).toList();
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  List<Booking> _filtered(String tab) => tab == 'all' ? _all : _all.where((b) => b.status == tab).toList();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Bookings'),
        bottom: TabBar(
          controller: _tabs,
          isScrollable: true,
          labelColor: Colors.white,
          unselectedLabelColor: Colors.white70,
          indicatorColor: kAccent,
          tabs: _statuses.map((s) => Tab(text: s[0].toUpperCase() + s.substring(1))).toList(),
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : TabBarView(
              controller: _tabs,
              children: _statuses.map((s) {
                final items = _filtered(s);
                if (items.isEmpty) return const EmptyState(icon: Icons.calendar_today_outlined, title: 'No bookings');
                return RefreshIndicator(
                  onRefresh: _load,
                  child: ListView.separated(
                    padding: const EdgeInsets.all(12),
                    itemCount: items.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 10),
                    itemBuilder: (_, i) {
                      final b = items[i];
                      return Card(
                        child: InkWell(
                          borderRadius: BorderRadius.circular(12),
                          onTap: () => context.push('/bookings/${b.id}'),
                          child: Padding(
                            padding: const EdgeInsets.all(14),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(children: [
                                  Expanded(child: Text(b.listingTitle ?? 'Booking #${b.id}', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15))),
                                  StatusBadge.fromStatus(b.status),
                                ]),
                                const SizedBox(height: 8),
                                Row(children: [
                                  const Icon(Icons.date_range, size: 14, color: kTextMuted),
                                  const SizedBox(width: 4),
                                  Text('${b.checkIn} → ${b.checkOut}', style: const TextStyle(fontSize: 13, color: kTextMuted)),
                                ]),
                                const SizedBox(height: 4),
                                Row(children: [
                                  const Icon(Icons.people_outline, size: 14, color: kTextMuted),
                                  const SizedBox(width: 4),
                                  Text('${b.guests} guest${b.guests > 1 ? 's' : ''}', style: const TextStyle(fontSize: 13, color: kTextMuted)),
                                  const Spacer(),
                                  Text('LKR ${b.totalPrice.toStringAsFixed(0)}', style: const TextStyle(fontWeight: FontWeight.w700, color: kPrimary)),
                                ]),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                );
              }).toList(),
            ),
    );
  }
}
