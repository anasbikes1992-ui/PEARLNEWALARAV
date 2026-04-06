<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Listing;
use App\Models\Booking;
use App\Models\TaxiRide;
use App\Models\PayoutRequest;
use Illuminate\Http\JsonResponse;

class AdminDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => [
                'total_users' => User::count(),
                'total_listings' => Listing::count(),
                'total_bookings' => Booking::count(),
                'total_rides' => TaxiRide::count(),
                'pending_payouts' => PayoutRequest::where('status', 'pending')->count(),
                'revenue_total' => Booking::where('status', 'completed')->sum('platform_fee'),
                'users_by_role' => [
                    'customers' => User::where('role', 'customer')->count(),
                    'providers' => User::where('role', 'provider')->count(),
                    'drivers' => User::where('role', 'driver')->count(),
                ],
                'recent_bookings' => Booking::with('customer:id,name,email')
                    ->latest()
                    ->take(10)
                    ->get(['id', 'customer_id', 'listing_id', 'status', 'total_price', 'created_at']),
            ],
        ]);
    }
}
