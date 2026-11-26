<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ComplaintResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ticket_code' => $this->ticket_code,
            'user_id' => $this->user_id,
            'technician_id' => $this->technician_id,
            'room_id' => $this->room_id,
            'category_id' => $this->category_id,
            'item_name' => $this->item_name,
            'description' => $this->description,
            'urgency' => $this->urgency->value,
            'urgency_label' => $this->urgency->label(),
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'photo_before_url' => $this->fileUrl($this->photo_before),
            'photo_after_url' => $this->fileUrl($this->photo_after),
            'admin_note' => $this->admin_note,
            'resolved_at' => $this->resolved_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'user' => $this->whenLoaded('user', fn () => new UserResource($this->user)),
            'technician' => $this->whenLoaded(
                'technician',
                fn () => $this->technician ? new UserResource($this->technician) : null,
            ),
            'room' => $this->whenLoaded('room', fn () => new RoomResource($this->room)),
            'category' => $this->whenLoaded('category', fn () => new CategoryResource($this->category)),
            'logs' => $this->whenLoaded(
                'logs',
                fn () => ComplaintLogResource::collection($this->logs),
            ),
        ];
    }

    /**
     * Build a public URL for a stored photo.
     */
    private function fileUrl(?string $path): ?string
    {
        if ($path === null) {
            return null;
        }

        return Storage::disk('public')->url($path);
    }
}
