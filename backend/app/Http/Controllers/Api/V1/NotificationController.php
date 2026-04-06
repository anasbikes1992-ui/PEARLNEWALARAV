<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $rows = DB::table('notifications')
            ->where('user_id', $request->user()->id)
            ->latest('created_at')
            ->limit(50)
            ->get();

        return response()->json($rows);
    }

    public function markRead(string $id): JsonResponse
    {
        DB::table('notifications')->where('id', $id)->update(['read_at' => now()]);

        return response()->json(['message' => 'Notification marked as read']);
    }
}
