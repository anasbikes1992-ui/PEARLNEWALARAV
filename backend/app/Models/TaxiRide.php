<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TaxiRide extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'passenger_id',
        'driver_id',
        'vehicle_id',
        'pickup_lat',
        'pickup_lng',
        'pickup_address',
        'dropoff_lat',
        'dropoff_lng',
        'dropoff_address',
        'distance_km',
        'estimated_fare',
        'actual_fare',
        'status',
        'promo_code_id',
    ];
}
