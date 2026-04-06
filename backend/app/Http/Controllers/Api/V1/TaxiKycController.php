<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\TaxiDriverKyc;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaxiKycController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'license_number' => ['required', 'string'],
            'license_front_path' => ['nullable', 'string'],
            'license_back_path' => ['nullable', 'string'],
        ]);

        $record = TaxiDriverKyc::query()->create([
            ...$data,
            'driver_id' => $request->user()->id,
            'status' => 'pending',
        ]);

        return response()->json($record, 201);
    }
}
