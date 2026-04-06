<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('taxi_rides', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('passenger_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('driver_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('vehicle_id')->nullable()->constrained('vehicles')->nullOnDelete();
            $table->decimal('pickup_lat', 11, 8);
            $table->decimal('pickup_lng', 11, 8);
            $table->string('pickup_address');
            $table->decimal('dropoff_lat', 11, 8);
            $table->decimal('dropoff_lng', 11, 8);
            $table->string('dropoff_address');
            $table->decimal('distance_km', 8, 2)->default(0);
            $table->decimal('estimated_fare', 12, 2)->default(0);
            $table->decimal('actual_fare', 12, 2)->nullable();
            $table->string('status')->default('requested');
            $table->foreignId('promo_code_id')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->string('cancellation_reason')->nullable();
            $table->unsignedTinyInteger('rating_by_passenger')->nullable();
            $table->unsignedTinyInteger('rating_by_driver')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('taxi_rides');
    }
};
