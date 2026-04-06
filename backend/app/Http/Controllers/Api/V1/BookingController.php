<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Listing;
use App\Services\BookingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function __construct(private readonly BookingService $bookingService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        return response()->json(
            Booking::query()->where('customer_id', $request->user()->id)->latest()->paginate(20)
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'listing_id' => ['required', 'integer', 'exists:listings,id'],
            'check_in' => ['required', 'date'],
            'check_out' => ['required', 'date', 'after:check_in'],
            'guests' => ['required', 'integer', 'min:1'],
            'total_amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $listing = Listing::query()->findOrFail($data['listing_id']);

        $booking = $this->bookingService->create([
            ...$data,
            'customer_id' => $request->user()->id,
            'provider_id' => $listing->user_id,
        ]);

        return response()->json($booking, 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(Booking::query()->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $booking = Booking::query()->findOrFail($id);
        $booking->update($request->only(['status', 'special_requests']));

        return response()->json($booking->fresh());
    }

    public function destroy(string $id): JsonResponse
    {
        $booking = Booking::query()->findOrFail($id);
        $booking->update(['status' => 'cancelled', 'cancelled_at' => now()]);

        return response()->json(['message' => 'Booking cancelled']);
    }
}
