'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { WalletData } from '@/types/listing';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function WalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiClient.getWallet()
      .then(setWallet)
      .finally(() => setLoading(false));
  }, []);

  const handlePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(payoutAmount);
    if (!amount || amount <= 0) return;
    setRequesting(true);
    setMessage('');
    try {
      await apiClient.requestPayout(amount);
      setMessage('Payout request submitted successfully');
      setPayoutAmount('');
      // Refresh wallet
      const fresh = await apiClient.getWallet();
      setWallet(fresh);
    } catch {
      setMessage('Failed to request payout');
    } finally {
      setRequesting(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Wallet</h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Card>
          <CardBody>
            <p className="text-sm text-[var(--color-muted)]">Balance</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-primary)]">
              LKR {wallet?.balance ?? '0.00'}
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-[var(--color-muted)]">Pearl Points</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-accent)]">
              {wallet?.pearl_points ?? 0} pts
            </p>
          </CardBody>
        </Card>
      </div>

      {/* Payout request */}
      <Card>
        <CardHeader><h2 className="text-lg font-semibold">Request Payout</h2></CardHeader>
        <CardBody>
          <form onSubmit={handlePayout} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input
                label="Amount (LKR)"
                type="number"
                min="100"
                step="0.01"
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
            <Button type="submit" isLoading={requesting}>Request Payout</Button>
          </form>
          {message && <p className="mt-3 text-sm text-[var(--color-primary)]">{message}</p>}
        </CardBody>
      </Card>

      {/* Transaction history */}
      <Card>
        <CardHeader><h2 className="text-lg font-semibold">Transaction History</h2></CardHeader>
        <CardBody>
          {!wallet?.transactions?.length ? (
            <p className="py-6 text-center text-[var(--color-muted)]">No transactions yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-[var(--color-muted)]">
                    <th className="pb-2 font-medium">Date</th>
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium">Description</th>
                    <th className="pb-2 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {wallet.transactions.map((tx) => (
                    <tr key={tx.id} className="border-b last:border-0">
                      <td className="py-3">{new Date(tx.created_at).toLocaleDateString()}</td>
                      <td className="py-3">
                        <Badge color={tx.type === 'credit' ? 'green' : 'red'}>{tx.type}</Badge>
                      </td>
                      <td className="py-3">{tx.description}</td>
                      <td className="py-3 text-right font-medium">LKR {tx.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
