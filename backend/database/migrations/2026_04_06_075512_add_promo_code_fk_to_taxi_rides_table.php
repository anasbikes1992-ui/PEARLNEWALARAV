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
        Schema::table('taxi_rides', function (Blueprint $table) {
            $table->foreign('promo_code_id')->references('id')->on('taxi_promos')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('taxi_rides', function (Blueprint $table) {
            $table->dropForeign(['promo_code_id']);
        });
    }
};
