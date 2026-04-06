<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class MessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $conversationId = $request->query('conversation_id');
        return response()->json(Message::query()->where('conversation_id', $conversationId)->latest()->paginate(50));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'conversation_id' => ['required', 'uuid'],
            'body' => ['nullable', 'string'],
            'type' => ['nullable', 'string'],
        ]);

        $message = Message::query()->create([
            'id' => (string) Str::uuid(),
            'conversation_id' => $data['conversation_id'],
            'sender_id' => $request->user()->id,
            'body' => $data['body'] ?? null,
            'type' => $data['type'] ?? 'text',
        ]);

        return response()->json($message, 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(Message::query()->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $message = Message::query()->findOrFail($id);
        $message->update($request->only(['read_at']));

        return response()->json($message->fresh());
    }

    public function destroy(string $id): JsonResponse
    {
        Message::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Message deleted']);
    }
}
