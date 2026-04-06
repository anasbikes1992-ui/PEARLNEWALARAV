import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/di/providers.dart';
import '../../../core/models.dart';
import '../../../core/theme.dart';
import '../../../shared/widgets/common.dart';

class WalletScreen extends ConsumerStatefulWidget {
  const WalletScreen({super.key});

  @override
  ConsumerState<WalletScreen> createState() => _WalletScreenState();
}

class _WalletScreenState extends ConsumerState<WalletScreen> {
  WalletData? _wallet;
  bool _loading = true;
  bool _paying = false;
  final _amountCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _amountCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final res = await ref.read(apiClientProvider).getWallet();
      setState(() {
        _wallet = WalletData.fromJson(res['data'] as Map<String, dynamic>? ?? res);
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  Future<void> _payout() async {
    final amt = double.tryParse(_amountCtrl.text.trim());
    if (amt == null || amt <= 0) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Enter a valid amount')));
      return;
    }
    setState(() => _paying = true);
    try {
      await ref.read(apiClientProvider).requestPayout(amt);
      _amountCtrl.clear();
      await _load();
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Payout requested!')));
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      if (mounted) setState(() => _paying = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Wallet')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _wallet == null
              ? const EmptyState(icon: Icons.account_balance_wallet_outlined, title: 'Wallet unavailable')
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView(
                    padding: const EdgeInsets.all(16),
                    children: [
                      // Balance card
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(24),
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(colors: [kPrimary, Color(0xFF1A6B9A)]),
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Column(
                          children: [
                            const Text('Available Balance', style: TextStyle(color: Colors.white70, fontSize: 14)),
                            const SizedBox(height: 4),
                            Text('LKR ${_wallet!.balance.toStringAsFixed(2)}', style: const TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.bold)),
                            const SizedBox(height: 12),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                              decoration: BoxDecoration(color: kAccent.withValues(alpha: 0.2), borderRadius: BorderRadius.circular(20)),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  const Icon(Icons.diamond, size: 16, color: kAccent),
                                  const SizedBox(width: 4),
                                  Text('${_wallet!.pearlPoints} Pearl Points', style: const TextStyle(color: kAccent, fontWeight: FontWeight.w600)),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 20),

                      // Payout form
                      const Text('Request Payout', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                      const SizedBox(height: 8),
                      Row(children: [
                        Expanded(
                          child: TextField(
                            controller: _amountCtrl,
                            keyboardType: const TextInputType.numberWithOptions(decimal: true),
                            decoration: const InputDecoration(hintText: 'Amount (LKR)', prefixIcon: Icon(Icons.payments_outlined)),
                          ),
                        ),
                        const SizedBox(width: 10),
                        ElevatedButton(
                          onPressed: _paying ? null : _payout,
                          child: _paying
                              ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                              : const Text('Payout'),
                        ),
                      ]),
                      const SizedBox(height: 24),

                      // Transaction history
                      const Text('Transaction History', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                      const SizedBox(height: 10),
                      if (_wallet!.transactions.isEmpty)
                        const Padding(
                          padding: EdgeInsets.only(top: 24),
                          child: EmptyState(icon: Icons.receipt_long_outlined, title: 'No transactions yet'),
                        )
                      else
                        ..._wallet!.transactions.map((t) => Padding(
                              padding: const EdgeInsets.only(bottom: 8),
                              child: Card(
                                child: ListTile(
                                  leading: CircleAvatar(
                                    radius: 18,
                                    backgroundColor: t.type == 'credit' ? Colors.green.shade50 : Colors.red.shade50,
                                    child: Icon(
                                      t.type == 'credit' ? Icons.arrow_downward : Icons.arrow_upward,
                                      size: 18,
                                      color: t.type == 'credit' ? Colors.green : Colors.red,
                                    ),
                                  ),
                                  title: Text(t.description ?? t.type, style: const TextStyle(fontWeight: FontWeight.w500, fontSize: 14)),
                                  subtitle: Text(t.createdAt, style: const TextStyle(fontSize: 12, color: kTextMuted)),
                                  trailing: Text(
                                    '${t.type == 'credit' ? '+' : '-'} LKR ${t.amount.toStringAsFixed(0)}',
                                    style: TextStyle(
                                      fontWeight: FontWeight.w600,
                                      color: t.type == 'credit' ? Colors.green : Colors.red,
                                    ),
                                  ),
                                ),
                              ),
                            )),
                    ],
                  ),
                ),
    );
  }
}
