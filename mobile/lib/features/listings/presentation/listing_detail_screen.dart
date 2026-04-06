import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:go_router/go_router.dart';
import '../../../core/di/providers.dart';
import '../../../core/models.dart';
import '../../../core/theme.dart';
import '../../../shared/widgets/common.dart';
import 'package:timeago/timeago.dart' as timeago;

class ListingDetailScreen extends ConsumerStatefulWidget {
  final int listingId;
  const ListingDetailScreen({super.key, required this.listingId});

  @override
  ConsumerState<ListingDetailScreen> createState() => _ListingDetailScreenState();
}

class _ListingDetailScreenState extends ConsumerState<ListingDetailScreen> {
  Listing? _listing;
  List<Review> _reviews = [];
  bool _loading = true;
  bool _fav = false;

  // Booking form
  DateTime? _checkIn;
  DateTime? _checkOut;
  int _guests = 1;
  bool _booking = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final api = ref.read(apiClientProvider);
      final results = await Future.wait([
        api.getListing(widget.listingId),
        api.getListingReviews(widget.listingId),
      ]);
      setState(() {
        final data = results[0]['data'] as Map<String, dynamic>;
        _listing = Listing.fromJson(data);
        final revData = (results[1]['data'] as List<dynamic>?) ?? [];
        _reviews = revData.map((e) => Review.fromJson(e as Map<String, dynamic>)).toList();
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  Future<void> _toggleFav() async {
    if (_listing == null) return;
    await ref.read(apiClientProvider).toggleFavorite(_listing!.id);
    setState(() => _fav = !_fav);
  }

  Future<void> _pickDate({required bool isCheckIn}) async {
    final now = DateTime.now();
    final date = await showDatePicker(
      context: context,
      initialDate: isCheckIn ? (_checkIn ?? now) : (_checkOut ?? (_checkIn ?? now).add(const Duration(days: 1))),
      firstDate: isCheckIn ? now : (_checkIn ?? now).add(const Duration(days: 1)),
      lastDate: now.add(const Duration(days: 365)),
    );
    if (date != null) setState(() => isCheckIn ? _checkIn = date : _checkOut = date);
  }

  Future<void> _submitBooking() async {
    if (_checkIn == null || _checkOut == null || _listing == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please select check-in and check-out dates')));
      return;
    }
    setState(() => _booking = true);
    try {
      await ref.read(apiClientProvider).createBooking({
        'listing_id': _listing!.id,
        'check_in': _checkIn!.toIso8601String().split('T').first,
        'check_out': _checkOut!.toIso8601String().split('T').first,
        'guests': _guests,
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Booking submitted!')));
        context.push('/bookings');
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      if (mounted) setState(() => _booking = false);
    }
  }

  String _fmtDate(DateTime d) => '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Scaffold(body: Center(child: CircularProgressIndicator()));
    if (_listing == null) return Scaffold(appBar: AppBar(), body: const EmptyState(icon: Icons.error_outline, title: 'Listing not found'));

    final l = _listing!;
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          // Hero image
          SliverAppBar(
            expandedHeight: 280,
            pinned: true,
            actions: [
              IconButton(
                icon: Icon(_fav ? Icons.favorite : Icons.favorite_border, color: _fav ? Colors.redAccent : Colors.white),
                onPressed: _toggleFav,
              ),
            ],
            flexibleSpace: FlexibleSpaceBar(
              background: l.heroImage.isNotEmpty
                  ? CachedNetworkImage(imageUrl: l.heroImage, fit: BoxFit.cover)
                  : Container(color: kBorder),
            ),
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Title & category
                  Text(l.title, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 4),
                  Row(children: [
                    StatusBadge.fromStatus(l.category),
                    const Spacer(),
                    Icon(Icons.star, size: 18, color: kAccent),
                    const SizedBox(width: 2),
                    Text('${l.rating.toStringAsFixed(1)} (${l.reviewCount})', style: const TextStyle(fontSize: 13)),
                  ]),
                  const SizedBox(height: 8),
                  if (l.city != null || l.district != null)
                    Row(children: [
                      const Icon(Icons.location_on, size: 16, color: kTextMuted),
                      const SizedBox(width: 4),
                      Text([l.city, l.district].where((e) => e != null).join(', '), style: const TextStyle(color: kTextMuted)),
                    ]),
                  const SizedBox(height: 12),
                  Text('LKR ${l.price.toStringAsFixed(0)} / night', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: kPrimary)),

                  // Description
                  if (l.description != null) ...[
                    const SizedBox(height: 16),
                    const Text('About', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 4),
                    Text(l.description!, style: const TextStyle(color: kTextMuted, height: 1.5)),
                  ],

                  // Amenities
                  if (l.amenities.isNotEmpty) ...[
                    const SizedBox(height: 16),
                    const Text('Amenities', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 6,
                      children: l.amenities.map((a) => Chip(
                        label: Text(a, style: const TextStyle(fontSize: 12)),
                        visualDensity: VisualDensity.compact,
                      )).toList(),
                    ),
                  ],

                  // Rules
                  if (l.rules.isNotEmpty) ...[
                    const SizedBox(height: 16),
                    const Text('House Rules', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 4),
                    ...l.rules.map((r) => Padding(
                      padding: const EdgeInsets.only(bottom: 2),
                      child: Row(children: [const Icon(Icons.check, size: 16, color: kPrimary), const SizedBox(width: 6), Expanded(child: Text(r))]),
                    )),
                  ],

                  // Host info
                  if (l.user != null) ...[
                    const SizedBox(height: 16),
                    const Text('Host', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 8),
                    Row(children: [
                      CircleAvatar(radius: 20, backgroundColor: kPrimary, child: Text(l.user!.name.isNotEmpty ? l.user!.name[0] : '?', style: const TextStyle(color: Colors.white))),
                      const SizedBox(width: 10),
                      Text(l.user!.name, style: const TextStyle(fontWeight: FontWeight.w500)),
                    ]),
                  ],

                  // Booking form
                  const SizedBox(height: 24),
                  const Divider(),
                  const SizedBox(height: 12),
                  const Text('Book this stay', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 12),
                  Row(children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () => _pickDate(isCheckIn: true),
                        icon: const Icon(Icons.calendar_today, size: 16),
                        label: Text(_checkIn != null ? _fmtDate(_checkIn!) : 'Check-in'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () => _pickDate(isCheckIn: false),
                        icon: const Icon(Icons.calendar_today, size: 16),
                        label: Text(_checkOut != null ? _fmtDate(_checkOut!) : 'Check-out'),
                      ),
                    ),
                  ]),
                  const SizedBox(height: 10),
                  Row(children: [
                    const Text('Guests: ', style: TextStyle(fontWeight: FontWeight.w500)),
                    IconButton(icon: const Icon(Icons.remove_circle_outline), onPressed: _guests > 1 ? () => setState(() => _guests--) : null),
                    Text('$_guests', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                    IconButton(icon: const Icon(Icons.add_circle_outline), onPressed: _guests < l.maxGuests ? () => setState(() => _guests++) : null),
                    Text('(max ${l.maxGuests})', style: const TextStyle(color: kTextMuted, fontSize: 12)),
                  ]),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: _booking ? null : _submitBooking,
                      child: _booking ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Text('Reserve Now'),
                    ),
                  ),

                  // Reviews
                  if (_reviews.isNotEmpty) ...[
                    const SizedBox(height: 24),
                    const Divider(),
                    const SizedBox(height: 12),
                    Text('Reviews (${_reviews.length})', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 10),
                    ..._reviews.map((rv) => Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(children: [
                            CircleAvatar(radius: 14, backgroundColor: kAccent, child: Text(rv.user?.name.isNotEmpty == true ? rv.user!.name[0] : '?', style: const TextStyle(fontSize: 12, color: Colors.white))),
                            const SizedBox(width: 8),
                            Expanded(child: Text(rv.user?.name ?? 'Guest', style: const TextStyle(fontWeight: FontWeight.w500))),
                            Row(children: List.generate(5, (s) => Icon(s < rv.rating ? Icons.star : Icons.star_border, size: 14, color: kAccent))),
                          ]),
                          if (rv.comment != null) Padding(padding: const EdgeInsets.only(top: 4, left: 36), child: Text(rv.comment!, style: const TextStyle(color: kTextMuted, height: 1.4))),
                          Padding(
                            padding: const EdgeInsets.only(top: 2, left: 36),
                            child: Text(
                              rv.createdAt.isNotEmpty ? timeago.format(DateTime.tryParse(rv.createdAt) ?? DateTime.now()) : '',
                              style: const TextStyle(fontSize: 11, color: kTextMuted),
                            ),
                          ),
                        ],
                      ),
                    )),
                  ],
                  const SizedBox(height: 32),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
