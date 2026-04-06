<?php

namespace App\Enums;

enum UserRole: string
{
    case Customer = 'customer';
    case Provider = 'provider';
    case Admin = 'admin';
    case TaxiDriver = 'taxi_driver';
}
