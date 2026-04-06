<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ListingController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Listing::query()->latest()->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'price' => ['required', 'numeric'],
            'latitude' => ['required', 'numeric'],
            'longitude' => ['required', 'numeric'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
        ]);

        $listing = Listing::query()->create([
            ...$data,
            'user_id' => $request->user()->id,
            'currency' => 'LKR',
            'status' => 'active',
        ]);

        return response()->json($listing, 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(Listing::query()->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $listing = Listing::query()->findOrFail($id);
        $listing->update($request->only(['title', 'description', 'price', 'status']));

        return response()->json($listing->fresh());
    }

    public function destroy(string $id): JsonResponse
    {
        Listing::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Listing deleted']);
    }
}
