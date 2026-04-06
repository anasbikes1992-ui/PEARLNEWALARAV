<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Review::with('reviewer:id,name,avatar_url');

        if ($request->route('listing')) {
            $query->where('listing_id', $request->route('listing'));
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'booking_id' => ['required', 'uuid', 'exists:bookings,id'],
            'reviewee_id' => ['required', 'integer', 'exists:users,id'],
            'listing_id' => ['required', 'integer', 'exists:listings,id'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['nullable', 'string'],
        ]);

        $review = Review::query()->create([
            ...$data,
            'reviewer_id' => $request->user()->id,
        ]);

        return response()->json($review, 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(Review::query()->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $review = Review::query()->findOrFail($id);
        $review->update($request->only(['rating', 'comment', 'response']));

        return response()->json($review->fresh());
    }

    public function destroy(string $id): JsonResponse
    {
        Review::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Review deleted']);
    }
}
