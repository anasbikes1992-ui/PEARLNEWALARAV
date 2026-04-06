<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\TaxiRide;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class RideController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            TaxiRide::query()->where('passenger_id', $request->user()->id)->latest()->paginate(20)
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'pickup_lat' => ['required', 'numeric'],
            'pickup_lng' => ['required', 'numeric'],
            'pickup_address' => ['required', 'string'],
            'dropoff_lat' => ['required', 'numeric'],
            'dropoff_lng' => ['required', 'numeric'],
            'dropoff_address' => ['required', 'string'],
        ]);

        $ride = TaxiRide::query()->create([
            'id' => (string) Str::uuid(),
            ...$data,
            'passenger_id' => $request->user()->id,
            'status' => 'requested',
        ]);

        return response()->json($ride, 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(TaxiRide::query()->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $ride = TaxiRide::query()->findOrFail($id);
        $ride->update($request->only(['status', 'driver_id', 'vehicle_id', 'actual_fare']));

        return response()->json($ride->fresh());
    }

    public function destroy(string $id): JsonResponse
    {
        TaxiRide::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Ride deleted']);
    }
}
