<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            Favorite::query()->where('user_id', $request->user()->id)->latest()->get()
        );
    }

    public function store(Request $request, string $listing): JsonResponse
    {
        $favorite = Favorite::query()->firstOrCreate([
            'user_id' => $request->user()->id,
            'listing_id' => $listing,
        ]);

        return response()->json($favorite, 201);
    }

    public function destroy(Request $request, string $listing): JsonResponse
    {
        Favorite::query()->where('user_id', $request->user()->id)->where('listing_id', $listing)->delete();

        return response()->json(['message' => 'Favorite removed']);
    }
}
