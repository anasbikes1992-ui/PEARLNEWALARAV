import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/di/providers.dart';
import '../../../core/models.dart';
import '../../../core/theme.dart';
import '../../../shared/widgets/common.dart';

class BookingDetailScreen extends ConsumerStatefulWidget {
  final int bookingId;
  const BookingDetailScreen({super.key, required this.bookingId});

  @override
  ConsumerState<BookingDetailScreen> createState() => _BookingDetailScreenState();
}

class _BookingDetailScreenState extends ConsumerState<BookingDetailScreen> {
  Booking? _booking;
  bool _loading = true;
  bool _cancelling = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await ref.read(apiClientProvider).getBooking(widget.bookingId);
      setState(() {
        _booking = Booking.fromJson(res['data'] as Map<String, dynamic>);
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  Future<void> _cancel() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text('Cancel Booking'),
        content: const Text('Are you sure you want to cancel this booking?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('No')),
          TextButton(onPressed: () => Navigator.pop(context, true), child: const Text('Yes, Cancel', style: TextStyle(color: Colors.red))),
        ],
      ),
    );
    if (confirm != true) return;
    setState(() => _cancelling = true);
    try {
      await ref.read(apiClientProvider).cancelBooking(widget.bookingId);
      await _load();
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      if (mounted) setState(() => _cancelling = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Scaffold(body: Center(child: CircularProgressIndicator()));
    if (_booking == null) return Scaffold(appBar: AppBar(), body: const EmptyState(icon: Icons.error_outline, title: 'Booking not found'));

    final b = _booking!;
    return Scaffold(
      appBar: AppBar(title: Text('Booking #${b.id}')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Status
            Center(child: StatusBadge.fromStatus(b.status)),
            const SizedBox(height: 16),

            // Listing title
            Text(b.listingTitle ?? 'Booking', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),

            _row('Check-in', b.checkIn),
            _row('Check-out', b.checkOut),
            _row('Guests', '${b.guests}'),
            if (b.customerName != null) _row('Customer', b.customerName!),
            const Divider(height: 32),

            // Price breakdown
            const Text('Price Breakdown', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            _priceRow('Total Price', b.totalPrice),
            _priceRow('Service Fee', b.serviceFee),
            _priceRow('Provider Earning', b.providerEarning),
            const Divider(height: 24),

            if (b.specialRequests != null && b.specialRequests!.isNotEmpty) ...[
              const Text('Special Requests', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
              const SizedBox(height: 4),
              Text(b.specialRequests!, style: const TextStyle(color: kTextMuted, height: 1.4)),
              const SizedBox(height: 16),
            ],

            // Cancel button
            if (b.status == 'pending' || b.status == 'confirmed')
              SizedBox(
                width: double.infinity,
                child: OutlinedButton(
                  onPressed: _cancelling ? null : _cancel,
                  style: OutlinedButton.styleFrom(
                    foregroundColor: Colors.red,
                    side: const BorderSide(color: Colors.red),
                  ),
                  child: _cancelling
                      ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
                      : const Text('Cancel Booking'),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _row(String label, String value) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Row(children: [
          Text(label, style: const TextStyle(color: kTextMuted, fontWeight: FontWeight.w500)),
          const Spacer(),
          Text(value, style: const TextStyle(fontWeight: FontWeight.w600)),
        ]),
      );

  Widget _priceRow(String label, double amount) => Padding(
        padding: const EdgeInsets.only(bottom: 6),
        child: Row(children: [
          Text(label, style: const TextStyle(color: kTextMuted)),
          const Spacer(),
          Text('LKR ${amount.toStringAsFixed(0)}', style: const TextStyle(fontWeight: FontWeight.w600)),
        ]),
      );
}
