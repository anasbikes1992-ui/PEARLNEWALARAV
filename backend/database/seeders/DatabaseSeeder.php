<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolesAndPermissionsSeeder::class,
            PlatformConfigSeeder::class,
            CategorySeeder::class,
            AdminUserSeeder::class,
            SitePageSeeder::class,
            TaxiPromoSeeder::class,
        ]);
    }
}
