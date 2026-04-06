<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\KycService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KycController extends Controller
{
    public function __construct(private readonly KycService $kycService)
    {
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'document_type' => ['required', 'string'],
            'file_path' => ['required', 'string'],
        ]);

        $doc = $this->kycService->submit([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        return response()->json($doc, 201);
    }

    public function status(Request $request): JsonResponse
    {
        return response()->json(
            $request->user()->kycDocuments()->latest()->get()
        );
    }
}
