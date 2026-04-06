<?php

namespace App\Services;

use App\Models\KycDocument;

class KycService
{
    public function submit(array $data): KycDocument
    {
        return KycDocument::query()->create([
            'user_id' => $data['user_id'],
            'document_type' => $data['document_type'],
            'file_path' => $data['file_path'],
            'status' => 'pending',
        ]);
    }
}
