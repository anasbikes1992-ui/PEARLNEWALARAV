<?php

namespace App\Services;

use App\Models\PaymentTransaction;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class WebXPayService
{
    public function createSession(array $data): array
    {
        $orderId = (string) Arr::get($data, 'order_id', Str::ulid());

        $payload = [
            'merchant_public_key' => config('webxpay.public_key'),
            'first_name' => Arr::get($data, 'first_name', 'PearlHub'),
            'last_name' => Arr::get($data, 'last_name', 'Customer'),
            'email' => Arr::get($data, 'email'),
            'phone' => Arr::get($data, 'phone'),
            'amount' => number_format((float) Arr::get($data, 'amount', 0), 2, '.', ''),
            'currency' => Arr::get($data, 'currency', 'LKR'),
            'order_id' => $orderId,
            'items' => Arr::get($data, 'items', 'PearlHub Booking'),
            'return_url' => Arr::get($data, 'return_url', route('api.payments.return')),
            'webhook_url' => Arr::get($data, 'webhook_url', route('api.webhooks.webxpay')),
        ];

        $payload['signature'] = $this->generateSignature($payload);

        return [
            'url' => config('webxpay.request_url'),
            'payload' => $payload,
            'order_id' => $orderId,
            'idempotency_key' => (string) Str::uuid(),
        ];
    }

    public function generateSignature(array $payload): string
    {
        $data = implode('|', [
            Arr::get($payload, 'merchant_public_key'),
            Arr::get($payload, 'order_id'),
            Arr::get($payload, 'amount'),
            Arr::get($payload, 'currency', 'LKR'),
        ]);

        return hash_hmac('sha256', $data, (string) config('webxpay.secret_key'));
    }

    public function verifySignature(array $payload): bool
    {
        $provided = (string) Arr::pull($payload, 'signature', Arr::get($payload, 'hash', ''));
        if ($provided === '') {
            return false;
        }

        $expected = $this->generateSignature($payload);

        return hash_equals($expected, $provided);
    }

    public function handleReturn(array $payload): array
    {
        if (! $this->verifySignature($payload)) {
            Log::warning('WebXPay return signature mismatch', ['payload' => $payload]);
            return ['verified' => false, 'status' => 'failed'];
        }

        Log::info('WebXPay return verified', ['order_id' => Arr::get($payload, 'order_id')]);

        return [
            'verified' => true,
            'order_id' => Arr::get($payload, 'order_id'),
            'status' => Arr::get($payload, 'status', 'success'),
        ];
    }

    public function handleWebhook(array $payload): array
    {
        $return = $this->handleReturn($payload);

        if ($return['verified'] === false) {
            return $return;
        }

        PaymentTransaction::query()
            ->where('gateway_order_id', $return['order_id'])
            ->where('status', 'pending')
            ->update([
                'status' => $return['status'] === 'success' ? 'paid' : 'failed',
                'paid_at' => now(),
                'metadata' => $payload,
            ]);

        return $return;
    }
}
