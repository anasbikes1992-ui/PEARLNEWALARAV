import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/di/providers.dart';
import '../../../core/models.dart';
import '../../../core/theme.dart';
import '../../../shared/widgets/listing_card.dart';
import '../../../shared/widgets/common.dart';

class ListingsScreen extends ConsumerStatefulWidget {
  const ListingsScreen({super.key});

  @override
  ConsumerState<ListingsScreen> createState() => _ListingsScreenState();
}

class _ListingsScreenState extends ConsumerState<ListingsScreen> {
  List<Listing> _listings = [];
  List<Category> _categories = [];
  bool _loading = true;
  String? _selectedCategory;
  final _search = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final api = ref.read(apiClientProvider);
      final query = <String, dynamic>{};
      if (_selectedCategory != null) query['category'] = _selectedCategory;
      if (_search.text.trim().isNotEmpty) query['search'] = _search.text.trim();

      final results = await Future.wait([
        api.getListings(query: query),
        if (_categories.isEmpty) api.getCategories(),
      ]);

      final listData = (results[0]['data'] as List<dynamic>?) ?? [];
      setState(() {
        _listings = listData.map((e) => Listing.fromJson(e as Map<String, dynamic>)).toList();
        if (results.length > 1) {
          final catData = (results[1]['data'] as List<dynamic>?) ?? [];
          _categories = catData.map((e) => Category.fromJson(e as Map<String, dynamic>)).toList();
        }
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Explore'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            onPressed: () => context.push('/notifications'),
          ),
        ],
      ),
      body: Column(
        children: [
          // Search bar
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
            child: TextField(
              controller: _search,
              decoration: InputDecoration(
                hintText: 'Search stays, services, events…',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: _search.text.isNotEmpty
                    ? IconButton(icon: const Icon(Icons.clear), onPressed: () { _search.clear(); _load(); })
                    : null,
              ),
              onSubmitted: (_) => _load(),
            ),
          ),
          // Category chips
          if (_categories.isNotEmpty)
            SizedBox(
              height: 52,
              child: ListView.separated(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                scrollDirection: Axis.horizontal,
                itemCount: _categories.length + 1,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (_, i) {
                  if (i == 0) {
                    return ChoiceChip(
                      label: const Text('All'),
                      selected: _selectedCategory == null,
                      selectedColor: kPrimary,
                      labelStyle: TextStyle(color: _selectedCategory == null ? Colors.white : kTextPrimary),
                      onSelected: (_) { setState(() => _selectedCategory = null); _load(); },
                    );
                  }
                  final cat = _categories[i - 1];
                  final sel = _selectedCategory == cat.slug;
                  return ChoiceChip(
                    label: Text(cat.name),
                    selected: sel,
                    selectedColor: kPrimary,
                    labelStyle: TextStyle(color: sel ? Colors.white : kTextPrimary),
                    onSelected: (_) { setState(() => _selectedCategory = cat.slug); _load(); },
                  );
                },
              ),
            ),
          // Listing grid
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : _listings.isEmpty
                    ? const EmptyState(icon: Icons.explore_off, title: 'No listings found')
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
                          itemCount: _listings.length,
                          itemBuilder: (_, i) {
                            final l = _listings[i];
                            return ListingCard(
                              listing: l,
                              onTap: () => context.push('/listings/${l.id}'),
                            );
                          },
                        ),
                      ),
          ),
        ],
      ),
    );
  }
}
