import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import '../../../core/di/providers.dart';
import '../../../core/models.dart';
import '../../../core/theme.dart';
import '../../../shared/widgets/common.dart';

class TaxiScreen extends ConsumerStatefulWidget {
  const TaxiScreen({super.key});

  @override
  ConsumerState<TaxiScreen> createState() => _TaxiScreenState();
}

class _TaxiScreenState extends ConsumerState<TaxiScreen> {
  final _pickupCtrl = TextEditingController();
  final _dropoffCtrl = TextEditingController();
  final _mapCtrl = MapController();
  bool _requesting = false;
  List<TaxiRide> _rides = [];
  bool _showHistory = false;

  // Default center: Colombo, Sri Lanka
  static const _colombo = LatLng(6.9271, 79.8612);

  @override
  void initState() {
    super.initState();
    _loadRides();
  }

  @override
  void dispose() {
    _pickupCtrl.dispose();
    _dropoffCtrl.dispose();
    _mapCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadRides() async {
    try {
      final res = await ref.read(apiClientProvider).getRides();
      final list = (res['data'] as List<dynamic>?) ?? [];
      setState(() => _rides = list.map((e) => TaxiRide.fromJson(e as Map<String, dynamic>)).toList());
    } catch (_) {}
  }

  Future<void> _requestRide() async {
    if (_pickupCtrl.text.trim().isEmpty || _dropoffCtrl.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Enter pickup and drop-off locations')));
      return;
    }
    setState(() => _requesting = true);
    try {
      await ref.read(apiClientProvider).requestRide({
        'pickup_address': _pickupCtrl.text.trim(),
        'dropoff_address': _dropoffCtrl.text.trim(),
        'pickup_lat': _colombo.latitude,
        'pickup_lng': _colombo.longitude,
        'dropoff_lat': _colombo.latitude + 0.01,
        'dropoff_lng': _colombo.longitude + 0.01,
      });
      _pickupCtrl.clear();
      _dropoffCtrl.clear();
      await _loadRides();
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Ride requested! Looking for a driver…')));
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      if (mounted) setState(() => _requesting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Book a Ride'),
        actions: [
          IconButton(
            icon: Icon(_showHistory ? Icons.map : Icons.history),
            onPressed: () => setState(() => _showHistory = !_showHistory),
          ),
        ],
      ),
      body: _showHistory ? _buildHistory() : _buildMap(),
    );
  }

  Widget _buildMap() {
    return Column(
      children: [
        // Map
        Expanded(
          flex: 3,
          child: FlutterMap(
            mapController: _mapCtrl,
            options: const MapOptions(initialCenter: _colombo, initialZoom: 13),
            children: [
              TileLayer(urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'),
              MarkerLayer(
                markers: [
                  Marker(
                    point: _colombo,
                    width: 40,
                    height: 40,
                    child: const Icon(Icons.my_location, color: kPrimary, size: 32),
                  ),
                ],
              ),
            ],
          ),
        ),
        // Request form
        Expanded(
          flex: 2,
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                TextField(
                  controller: _pickupCtrl,
                  decoration: const InputDecoration(
                    hintText: 'Pickup location',
                    prefixIcon: Icon(Icons.trip_origin, color: Colors.green),
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _dropoffCtrl,
                  decoration: const InputDecoration(
                    hintText: 'Drop-off location',
                    prefixIcon: Icon(Icons.location_on, color: Colors.redAccent),
                  ),
                ),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: _requesting ? null : _requestRide,
                    icon: _requesting
                        ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                        : const Icon(Icons.local_taxi),
                    label: const Text('Request Ride'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildHistory() {
    if (_rides.isEmpty) return const EmptyState(icon: Icons.local_taxi, title: 'No rides yet');
    return ListView.separated(
      padding: const EdgeInsets.all(12),
      itemCount: _rides.length,
      separatorBuilder: (_, __) => const SizedBox(height: 8),
      itemBuilder: (_, i) {
        final r = _rides[i];
        return Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(children: [
                  Expanded(child: Text('Ride #${r.id}', style: const TextStyle(fontWeight: FontWeight.w600))),
                  StatusBadge.fromStatus(r.status),
                ]),
                const SizedBox(height: 8),
                Row(children: [
                  const Icon(Icons.trip_origin, size: 14, color: Colors.green),
                  const SizedBox(width: 6),
                  Expanded(child: Text(r.pickupAddress ?? '${r.pickupLat}, ${r.pickupLng}', style: const TextStyle(fontSize: 13))),
                ]),
                const SizedBox(height: 4),
                Row(children: [
                  const Icon(Icons.location_on, size: 14, color: Colors.redAccent),
                  const SizedBox(width: 6),
                  Expanded(child: Text(r.dropoffAddress ?? '${r.dropoffLat}, ${r.dropoffLng}', style: const TextStyle(fontSize: 13))),
                ]),
                const SizedBox(height: 6),
                Row(children: [
                  if (r.driverName != null) ...[
                    const Icon(Icons.person, size: 14, color: kTextMuted),
                    const SizedBox(width: 4),
                    Text(r.driverName!, style: const TextStyle(fontSize: 13, color: kTextMuted)),
                  ],
                  const Spacer(),
                  if (r.fare != null)
                    Text('LKR ${r.fare!.toStringAsFixed(0)}', style: const TextStyle(fontWeight: FontWeight.w700, color: kPrimary)),
                ]),
              ],
            ),
          ),
        );
      },
    );
  }
}
