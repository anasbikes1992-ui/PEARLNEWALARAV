<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\WebXPayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebhookController extends Controller
{
    public function __construct(private readonly WebXPayService $webXPayService)
    {
    }

    public function webxpay(Request $request): JsonResponse
    {
        return response()->json($this->webXPayService->handleWebhook($request->all()));
    }
}
