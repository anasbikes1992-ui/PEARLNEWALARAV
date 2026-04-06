<?php

return [
    'public_key' => env('WEBXPAY_PUBLIC_KEY'),
    'secret_key' => env('WEBXPAY_SECRET_KEY'),
    'sandbox' => env('WEBXPAY_SANDBOX', true),
    'request_url' => env('WEBXPAY_SANDBOX', true)
        ? 'https://stagingxpay.info/index.php?route=checkout/billing'
        : 'https://webxpay.com/index.php?route=checkout/billing',
];
