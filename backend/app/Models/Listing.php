<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Listing extends Model
{
    protected $fillable = [
        'user_id',
        'category_id',
        'title',
        'description',
        'price',
        'currency',
        'latitude',
        'longitude',
        'location',
        'address',
        'city',
        'country',
        'tags',
        'amenities',
        'rules',
        'images',
        'status',
        'is_featured',
        'superhost_eligible',
        'avg_rating',
        'review_count',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'tags' => 'array',
            'amenities' => 'array',
            'rules' => 'array',
            'images' => 'array',
            'is_featured' => 'boolean',
            'superhost_eligible' => 'boolean',
            'avg_rating' => 'decimal:2',
        ];
    }
}
