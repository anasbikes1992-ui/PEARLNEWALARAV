<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Vehicle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VehicleController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Vehicle::query()->latest()->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', 'string'],
            'make' => ['required', 'string'],
            'model' => ['required', 'string'],
            'plate_number' => ['required', 'string', 'unique:vehicles,plate_number'],
        ]);

        $vehicle = Vehicle::query()->create([
            ...$data,
            'driver_id' => $request->user()->id,
            'status' => 'active',
        ]);

        return response()->json($vehicle, 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(Vehicle::query()->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $vehicle = Vehicle::query()->findOrFail($id);
        $vehicle->update($request->only(['type', 'make', 'model', 'color', 'status']));

        return response()->json($vehicle->fresh());
    }

    public function destroy(string $id): JsonResponse
    {
        Vehicle::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Vehicle deleted']);
    }
}
