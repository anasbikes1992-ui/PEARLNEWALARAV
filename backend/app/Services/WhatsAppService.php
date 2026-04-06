<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

class WhatsAppService
{
    public function send(string $to, string $message): bool
    {
        Log::info('WhatsApp notification queued', ['to' => $to, 'message' => $message]);

        return true;
    }
}
