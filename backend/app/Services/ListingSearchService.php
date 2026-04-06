<?php

namespace App\Services;

use App\Models\Listing;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class ListingSearchService
{
    public function search(float $latitude, float $longitude, float $radiusKm = 25, int $perPage = 20): LengthAwarePaginator
    {
        $latRange = $radiusKm / 111;
        $lngRange = $radiusKm / (111 * max(cos(deg2rad($latitude)), 0.01));

        return Listing::query()
            ->whereBetween('latitude', [$latitude - $latRange, $latitude + $latRange])
            ->whereBetween('longitude', [$longitude - $lngRange, $longitude + $lngRange])
            ->selectRaw(
                'listings.*, (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))) as distance_km',
                [$latitude, $longitude, $latitude]
            )
            ->having('distance_km', '<=', $radiusKm)
            ->orderBy('distance_km')
            ->paginate($perPage);
    }
}
