<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\KycDocument;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminKycController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = KycDocument::with('user:id,name,email');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function show(KycDocument $kyc): JsonResponse
    {
        return response()->json([
            'data' => $kyc->load('user'),
        ]);
    }

    public function approve(KycDocument $kyc): JsonResponse
    {
        $kyc->update(['status' => 'approved', 'reviewed_at' => now()]);
        $kyc->user->update(['verified' => true]);

        return response()->json([
            'message' => 'KYC approved.',
            'data' => $kyc->fresh(),
        ]);
    }

    public function reject(Request $request, KycDocument $kyc): JsonResponse
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $kyc->update([
            'status' => 'rejected',
            'rejection_reason' => $validated['reason'],
            'reviewed_at' => now(),
        ]);

        return response()->json([
            'message' => 'KYC rejected.',
            'data' => $kyc->fresh(),
        ]);
    }
}
