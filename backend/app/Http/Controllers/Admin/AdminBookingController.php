<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminBookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Booking::with(['customer:id,name,email', 'listing:id,title']);

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function show(Booking $booking): JsonResponse
    {
        return response()->json([
            'data' => $booking->load(['customer', 'listing', 'paymentTransactions']),
        ]);
    }

    public function update(Request $request, Booking $booking): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:confirmed,cancelled,completed,refunded',
            'admin_note' => 'nullable|string|max:1000',
        ]);

        $booking->update($validated);

        return response()->json(['data' => $booking->fresh()]);
    }
}
