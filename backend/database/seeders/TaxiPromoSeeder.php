<?php

namespace Database\Seeders;

use App\Models\TaxiPromo;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TaxiPromoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        TaxiPromo::query()->updateOrCreate(
            ['code' => 'WELCOME10'],
            [
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'max_discount' => 500,
                'min_fare' => 100,
                'usage_limit' => 10000,
                'is_active' => true,
                'valid_from' => now()->subDay(),
                'valid_until' => now()->addMonths(6),
            ]
        );
    }
}
