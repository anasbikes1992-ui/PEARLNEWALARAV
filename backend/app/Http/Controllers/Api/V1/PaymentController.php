<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\WebXPayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct(private readonly WebXPayService $webXPayService)
    {
    }

    public function createSession(Request $request): JsonResponse
    {
        $data = $request->validate([
            'first_name' => ['required', 'string'],
            'last_name' => ['required', 'string'],
            'email' => ['required', 'email'],
            'phone' => ['required', 'string'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'booking_id' => ['required', 'uuid', 'exists:bookings,id'],
            'order_id' => ['nullable', 'string'],
            'return_url' => ['nullable', 'url'],
            'items' => ['nullable', 'string'],
        ]);

        $booking = Booking::query()->findOrFail($data['booking_id']);
        if ((float) $data['amount'] !== (float) $booking->total_amount) {
            return response()->json(['message' => 'Invalid payment amount for booking'], 422);
        }

        return response()->json($this->webXPayService->createSession($data));
    }

    public function handleReturn(Request $request): JsonResponse
    {
        return response()->json($this->webXPayService->handleReturn($request->all()));
    }
}
