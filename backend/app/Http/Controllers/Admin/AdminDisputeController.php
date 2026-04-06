<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Dispute;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDisputeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Dispute::with(['booking', 'reporter:id,name,email']);

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function show(Dispute $dispute): JsonResponse
    {
        return response()->json([
            'data' => $dispute->load(['booking.customer', 'booking.listing', 'reporter']),
        ]);
    }

    public function update(Request $request, Dispute $dispute): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:investigating,resolved,dismissed',
            'resolution_note' => 'nullable|string|max:2000',
        ]);

        $dispute->update($validated);

        return response()->json(['data' => $dispute->fresh()]);
    }
}
