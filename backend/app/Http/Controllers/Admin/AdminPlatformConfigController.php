<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PlatformConfig;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminPlatformConfigController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => PlatformConfig::all()]);
    }

    public function show(PlatformConfig $config): JsonResponse
    {
        return response()->json(['data' => $config]);
    }

    public function update(Request $request, PlatformConfig $config): JsonResponse
    {
        $validated = $request->validate([
            'value' => 'required',
        ]);

        $config->update($validated);

        return response()->json(['data' => $config->fresh()]);
    }
}
