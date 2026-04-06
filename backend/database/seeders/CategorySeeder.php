<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = ['stays', 'vehicles', 'properties', 'events', 'taxi', 'sme'];

        foreach ($categories as $index => $slug) {
            Category::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => ['en' => ucfirst($slug)],
                    'sort_order' => $index + 1,
                ]
            );
        }
    }
}
