<?php

namespace Database\Seeders;

use App\Models\SitePage;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class SitePageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $pages = [
            'about' => 'About PearlHub Pro',
            'privacy' => 'Privacy Policy',
            'terms' => 'Terms and Conditions',
            'faq' => 'Frequently Asked Questions',
        ];

        foreach ($pages as $slug => $title) {
            SitePage::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => ['en' => $title],
                    'content' => ['en' => ''],
                    'is_published' => true,
                ]
            );
        }
    }
}
