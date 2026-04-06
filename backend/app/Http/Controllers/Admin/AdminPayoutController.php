<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PayoutRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminPayoutController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = PayoutRequest::with('user:id,name,email,balance');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function show(PayoutRequest $payout): JsonResponse
    {
        return response()->json([
            'data' => $payout->load('user'),
        ]);
    }

    public function approve(PayoutRequest $payout): JsonResponse
    {
        if ($payout->status !== 'pending') {
            return response()->json(['message' => 'Payout is not pending.'], 422);
        }

        DB::transaction(function () use ($payout) {
            $payout->update(['status' => 'approved']);
            $payout->user->decrement('balance', $payout->amount);
        });

        return response()->json([
            'message' => 'Payout approved.',
            'data' => $payout->fresh()->load('user'),
        ]);
    }

    public function reject(Request $request, PayoutRequest $payout): JsonResponse
    {
        if ($payout->status !== 'pending') {
            return response()->json(['message' => 'Payout is not pending.'], 422);
        }

        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $payout->update([
            'status' => 'rejected',
            'rejection_reason' => $validated['reason'],
        ]);

        return response()->json([
            'message' => 'Payout rejected.',
            'data' => $payout->fresh(),
        ]);
    }
}
