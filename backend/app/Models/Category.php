<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'parent_id',
        'icon',
        'sort_order',
    ];

    protected $casts = [
        'name' => 'array',
    ];
}
