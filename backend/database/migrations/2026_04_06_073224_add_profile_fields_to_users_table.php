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
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('customer');
            $table->string('phone')->nullable();
            $table->string('avatar_url')->nullable();
            $table->string('nic')->nullable();
            $table->decimal('balance', 12, 2)->default(0);
            $table->integer('pearl_points')->default(0);
            $table->string('membership_type')->default('standard');
            $table->boolean('verified')->default(false);
            $table->timestamp('suspension_until')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'role',
                'phone',
                'avatar_url',
                'nic',
                'balance',
                'pearl_points',
                'membership_type',
                'verified',
                'suspension_until',
            ]);
        });
    }
};
