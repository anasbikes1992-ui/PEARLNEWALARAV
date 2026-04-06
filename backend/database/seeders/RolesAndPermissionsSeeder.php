<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'manage-listings',
            'manage-bookings',
            'manage-wallet',
            'manage-rides',
            'manage-kyc',
            'manage-disputes',
            'manage-users',
            'admin-dashboard',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $customer = Role::findOrCreate('customer', 'web');
        $provider = Role::findOrCreate('provider', 'web');
        $taxiDriver = Role::findOrCreate('taxi_driver', 'web');
        $admin = Role::findOrCreate('admin', 'web');

        $provider->givePermissionTo(['manage-listings', 'manage-bookings', 'manage-wallet']);
        $customer->givePermissionTo(['manage-bookings']);
        $taxiDriver->givePermissionTo(['manage-rides', 'manage-wallet']);
        $admin->givePermissionTo($permissions);
    }
}
