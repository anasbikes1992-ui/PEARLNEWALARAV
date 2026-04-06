<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@pearlhub.local'],
            [
                'name' => 'PearlHub Admin',
                'password' => Hash::make('ChangeThisPassword123!'),
                'role' => 'admin',
                'verified' => true,
            ]
        );

        $admin->assignRole('admin');
    }
}
