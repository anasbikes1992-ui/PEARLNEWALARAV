import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/di/providers.dart';
import '../../../core/models.dart';
import '../../../shared/widgets/listing_card.dart';
import '../../../shared/widgets/common.dart';

class FavoritesScreen extends ConsumerStatefulWidget {
  const FavoritesScreen({super.key});

  @override
  ConsumerState<FavoritesScreen> createState() => _FavoritesScreenState();
}

class _FavoritesScreenState extends ConsumerState<FavoritesScreen> {
  List<Listing> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await ref.read(apiClientProvider).getFavorites();
      final list = (res['data'] as List<dynamic>?) ?? [];
      setState(() {
        _items = list.map((e) {
          final raw = e as Map<String, dynamic>;
          return Listing.fromJson(raw['listing'] as Map<String, dynamic>? ?? raw);
        }).toList();
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  Future<void> _remove(int index) async {
    final listing = _items[index];
    await ref.read(apiClientProvider).toggleFavorite(listing.id);
    setState(() => _items.removeAt(index));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Favorites')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _items.isEmpty
              ? const EmptyState(icon: Icons.favorite_border, title: 'No favorites yet', subtitle: 'Tap the heart on listings to save them here')
              : RefreshIndicator(
                  onRefresh: _load,
                  child: GridView.builder(
                    padding: const EdgeInsets.all(12),
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      childAspectRatio: 0.72,
                      crossAxisSpacing: 10,
                      mainAxisSpacing: 10,
                    ),
                    itemCount: _items.length,
                    itemBuilder: (_, i) {
                      final l = _items[i];
                      return ListingCard(
                        listing: l,
                        isFavorite: true,
                        onFavoriteTap: () => _remove(i),
                        onTap: () => context.push('/listings/${l.id}'),
                      );
                    },
                  ),
                ),
    );
  }
}
