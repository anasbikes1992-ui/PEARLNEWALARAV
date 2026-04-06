<?php

namespace App\Services;

use App\Models\ReputationScore;
use App\Models\User;

class ReputationService
{
    public function refreshUser(User $user): ReputationScore
    {
        $avg = (float) $user->receivedReviews()->avg('rating');
        $count = (int) $user->receivedReviews()->count();

        return ReputationScore::query()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'overall_score' => $avg,
                'total_reviews' => $count,
                'superhost_status' => $avg >= 4.8 && $count >= 10,
                'last_calculated_at' => now(),
            ]
        );
    }
}
