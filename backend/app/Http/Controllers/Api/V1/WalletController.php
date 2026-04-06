<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PayoutRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WalletController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'balance' => $user->balance,
            'pearl_points' => $user->pearl_points,
            'transactions' => $user->walletTransactions()->latest()->take(50)->get(),
        ]);
    }

    public function requestPayout(Request $request): JsonResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:1'],
            'bank_details' => ['required', 'array'],
        ]);

        $payout = PayoutRequest::query()->create([
            'user_id' => $request->user()->id,
            'amount' => $data['amount'],
            'bank_details' => $data['bank_details'],
            'status' => 'pending',
        ]);

        return response()->json($payout, 201);
    }
}
