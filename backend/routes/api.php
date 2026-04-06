<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BookingController;
use App\Http\Controllers\Api\V1\ConversationController;
use App\Http\Controllers\Api\V1\FavoriteController;
use App\Http\Controllers\Api\V1\KycController;
use App\Http\Controllers\Api\V1\ListingController;
use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\PromoController;
use App\Http\Controllers\Api\V1\ReviewController;
use App\Http\Controllers\Api\V1\RideController;
use App\Http\Controllers\Api\V1\TaxiKycController;
use App\Http\Controllers\Api\V1\VehicleController;
use App\Http\Controllers\Api\V1\WalletController;
use App\Http\Controllers\Api\V1\WebhookController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\AdminBookingController;
use App\Http\Controllers\Admin\AdminDisputeController;
use App\Http\Controllers\Admin\AdminPayoutController;
use App\Http\Controllers\Admin\AdminKycController;
use App\Http\Controllers\Admin\AdminSitePageController;
use App\Http\Controllers\Admin\AdminPlatformConfigController;
use App\Models\Category;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::get('/listings', [ListingController::class, 'index']);
    Route::get('/listings/{listing}', [ListingController::class, 'show']);
    Route::get('/listings/{listing}/reviews', [ReviewController::class, 'index']);

    Route::get('/categories', function () {
        return response()->json(['data' => Category::all()]);
    });
    Route::get('/promos', [PromoController::class, 'index']);

    Route::post('/webhooks/webxpay', [WebhookController::class, 'webxpay'])->name('api.webhooks.webxpay');
    Route::get('/payments/return', [PaymentController::class, 'handleReturn'])->name('api.payments.return');

    // Authenticated
    Route::middleware(['auth:sanctum', 'check.suspension'])->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::put('/auth/profile', [AuthController::class, 'updateProfile']);

        Route::apiResource('bookings', BookingController::class);
        Route::post('/payments/create-session', [PaymentController::class, 'createSession']);
        Route::get('/wallet', [WalletController::class, 'index']);
        Route::post('/wallet/payout-requests', [WalletController::class, 'requestPayout']);

        Route::apiResource('reviews', ReviewController::class)->only(['store', 'update', 'destroy']);
        Route::post('/kyc/documents', [KycController::class, 'store']);
        Route::get('/kyc/status', [KycController::class, 'status']);

        Route::apiResource('conversations', ConversationController::class)->only(['index', 'store', 'show']);
        Route::apiResource('messages', MessageController::class)->only(['index', 'store']);

        Route::get('/favorites', [FavoriteController::class, 'index']);
        Route::post('/favorites/{listing}', [FavoriteController::class, 'store']);
        Route::delete('/favorites/{listing}', [FavoriteController::class, 'destroy']);

        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::patch('/notifications/{id}/read', [NotificationController::class, 'markRead']);

        Route::apiResource('rides', RideController::class);
        Route::apiResource('vehicles', VehicleController::class);
        Route::apiResource('promos', PromoController::class)->only(['show']);
        Route::post('/taxi-kyc', [TaxiKycController::class, 'store']);

        Route::middleware(['role:provider|admin'])->group(function () {
            Route::apiResource('listings', ListingController::class)->except(['index', 'show']);
        });

        // Admin
        Route::prefix('admin')->middleware('role:admin')->group(function () {
            Route::get('/dashboard', [AdminDashboardController::class, 'index']);

            Route::get('/users', [AdminUserController::class, 'index']);
            Route::get('/users/{user}', [AdminUserController::class, 'show']);
            Route::put('/users/{user}', [AdminUserController::class, 'update']);
            Route::post('/users/{user}/suspend', [AdminUserController::class, 'suspend']);
            Route::post('/users/{user}/unsuspend', [AdminUserController::class, 'unsuspend']);

            Route::get('/bookings', [AdminBookingController::class, 'index']);
            Route::get('/bookings/{booking}', [AdminBookingController::class, 'show']);
            Route::put('/bookings/{booking}', [AdminBookingController::class, 'update']);

            Route::get('/disputes', [AdminDisputeController::class, 'index']);
            Route::get('/disputes/{dispute}', [AdminDisputeController::class, 'show']);
            Route::put('/disputes/{dispute}', [AdminDisputeController::class, 'update']);

            Route::get('/payouts', [AdminPayoutController::class, 'index']);
            Route::get('/payouts/{payout}', [AdminPayoutController::class, 'show']);
            Route::post('/payouts/{payout}/approve', [AdminPayoutController::class, 'approve']);
            Route::post('/payouts/{payout}/reject', [AdminPayoutController::class, 'reject']);

            Route::get('/kyc', [AdminKycController::class, 'index']);
            Route::get('/kyc/{kyc}', [AdminKycController::class, 'show']);
            Route::post('/kyc/{kyc}/approve', [AdminKycController::class, 'approve']);
            Route::post('/kyc/{kyc}/reject', [AdminKycController::class, 'reject']);

            Route::apiResource('site-pages', AdminSitePageController::class);
            Route::get('/config', [AdminPlatformConfigController::class, 'index']);
            Route::get('/config/{config}', [AdminPlatformConfigController::class, 'show']);
            Route::put('/config/{config}', [AdminPlatformConfigController::class, 'update']);
        });
    });
});
