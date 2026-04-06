<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminUserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::query();

        if ($request->filled('role')) {
            $query->where('role', $request->input('role'));
        }
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%")
                  ->orWhere('email', 'ilike', "%{$search}%");
            });
        }
        if ($request->filled('verified')) {
            $query->where('verified', $request->boolean('verified'));
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function show(User $user): JsonResponse
    {
        return response()->json([
            'data' => $user->load(['listings', 'kycDocuments']),
        ]);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'role' => 'sometimes|in:customer,provider,driver,admin',
            'verified' => 'sometimes|boolean',
            'membership_type' => 'sometimes|in:standard,silver,gold,platinum',
        ]);

        $user->update($validated);

        return response()->json(['data' => $user->fresh()]);
    }

    public function suspend(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'until' => 'required|date|after:now',
            'reason' => 'required|string|max:500',
        ]);

        $user->update(['suspension_until' => $validated['until']]);

        return response()->json([
            'message' => "User suspended until {$validated['until']}.",
            'data' => $user->fresh(),
        ]);
    }

    public function unsuspend(User $user): JsonResponse
    {
        $user->update(['suspension_until' => null]);

        return response()->json([
            'message' => 'User unsuspended.',
            'data' => $user->fresh(),
        ]);
    }
}
