<?php

namespace App\Services;

use App\Models\Booking;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BookingService
{
    public function create(array $data): Booking
    {
        return DB::transaction(function () use ($data) {
            $totalAmount = (float) $data['total_amount'];
            $platformFee = round($totalAmount * 0.10, 2);

            return Booking::query()->create([
                'id' => (string) Str::uuid(),
                'listing_id' => $data['listing_id'],
                'customer_id' => $data['customer_id'],
                'provider_id' => $data['provider_id'],
                'check_in' => $data['check_in'],
                'check_out' => $data['check_out'],
                'guests' => $data['guests'] ?? 1,
                'total_amount' => $totalAmount,
                'platform_fee' => $platformFee,
                'provider_amount' => round($totalAmount - $platformFee, 2),
                'status' => 'pending',
                'special_requests' => $data['special_requests'] ?? null,
            ]);
        });
    }
}
