<?php

namespace App\Enums;

enum RideStatus: string
{
    case Requested = 'requested';
    case Accepted = 'accepted';
    case Started = 'started';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
}
