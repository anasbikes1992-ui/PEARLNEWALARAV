<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\TaxiPromo;
use Illuminate\Http\JsonResponse;

class PromoController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(TaxiPromo::query()->where('is_active', true)->latest()->get());
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(TaxiPromo::query()->findOrFail($id));
    }
}
