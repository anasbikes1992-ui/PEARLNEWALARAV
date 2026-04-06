<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ConversationController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Conversation::query()->latest()->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $conversation = Conversation::query()->create([
            'id' => (string) Str::uuid(),
            'type' => $request->input('type', 'booking'),
            'booking_id' => $request->input('booking_id'),
            'ride_id' => $request->input('ride_id'),
            'created_by' => $request->user()->id,
        ]);

        return response()->json($conversation, 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(Conversation::query()->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $conversation = Conversation::query()->findOrFail($id);
        $conversation->update($request->only(['type']));

        return response()->json($conversation->fresh());
    }

    public function destroy(string $id): JsonResponse
    {
        Conversation::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Conversation deleted']);
    }
}
