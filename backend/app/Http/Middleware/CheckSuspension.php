<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckSuspension
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->suspension_until && now()->lt($user->suspension_until)) {
            return response()->json([
                'message' => 'Account suspended',
                'suspension_until' => $user->suspension_until,
            ], 423);
        }

        return $next($request);
    }
}
