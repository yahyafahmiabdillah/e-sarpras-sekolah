<?php

namespace App\Http\Requests;

use App\Enums\ComplaintStatus;
use App\Enums\UrgencyLevel;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ComplaintIndexRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => ['nullable', Rule::enum(ComplaintStatus::class)],
            'urgency' => ['nullable', Rule::enum(UrgencyLevel::class)],
            'room_id' => ['nullable', 'integer', 'exists:rooms,id'],
            'search' => ['nullable', 'string', 'max:255'],
        ];
    }
}
