<?php

namespace Database\Seeders;

use App\Models\PlatformConfig;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PlatformConfigSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $rows = [
            ['key' => 'commission_rate', 'value' => ['percent' => 10]],
            ['key' => 'supported_locales', 'value' => ['en', 'si', 'ta', 'ar', 'de', 'fr', 'ja', 'zh', 'ru']],
            ['key' => 'default_currency', 'value' => ['currency' => 'LKR']],
        ];

        foreach ($rows as $row) {
            PlatformConfig::query()->updateOrCreate(
                ['key' => $row['key']],
                ['value' => $row['value']]
            );
        }
    }
}
