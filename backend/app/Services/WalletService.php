<?php

namespace App\Services;

use App\Models\User;
use App\Models\WalletTransaction;
use Illuminate\Support\Facades\DB;

class WalletService
{
    public function credit(int $userId, float $amount, string $type = 'credit', ?string $description = null): void
    {
        DB::transaction(function () use ($userId, $amount, $type, $description) {
            $user = User::query()->whereKey($userId)->lockForUpdate()->firstOrFail();
            $user->balance = (float) $user->balance + $amount;
            $user->save();

            WalletTransaction::query()->create([
                'user_id' => $userId,
                'type' => $type,
                'amount' => $amount,
                'balance_after' => $user->balance,
                'description' => $description,
            ]);
        });
    }

    public function debit(int $userId, float $amount, string $type = 'debit', ?string $description = null): void
    {
        $this->credit($userId, -abs($amount), $type, $description);
    }
}
