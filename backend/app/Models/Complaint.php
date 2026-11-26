<?php

namespace App\Models;

use App\Enums\ComplaintStatus;
use App\Enums\UrgencyLevel;
use Database\Factories\ComplaintFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Complaint extends Model
{
    /** @use HasFactory<ComplaintFactory> */
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'ticket_code',
        'user_id',
        'technician_id',
        'room_id',
        'category_id',
        'item_name',
        'description',
        'urgency',
        'photo_before',
        'photo_after',
        'status',
        'admin_note',
        'resolved_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'urgency' => UrgencyLevel::class,
            'status' => ComplaintStatus::class,
            'resolved_at' => 'datetime',
        ];
    }

    /**
     * Generate the ticket code automatically when none is provided.
     */
    protected static function booted(): void
    {
        static::creating(function (Complaint $complaint): void {
            if (blank($complaint->ticket_code)) {
                $complaint->ticket_code = static::generateTicketCode();
            }
        });
    }

    /**
     * Build a ticket code in the SRP-YYYYMM-XXX format.
     */
    public static function generateTicketCode(): string
    {
        $prefix = 'SRP-'.now()->format('Ym').'-';

        $latestCode = static::query()
            ->where('ticket_code', 'like', $prefix.'%')
            ->max('ticket_code');

        $sequence = $latestCode === null
            ? 1
            : ((int) substr($latestCode, -3)) + 1;

        return sprintf('%s%03d', $prefix, $sequence);
    }

    /**
     * The user who submitted the complaint.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The technician assigned to the complaint.
     */
    public function technician(): BelongsTo
    {
        return $this->belongsTo(User::class, 'technician_id');
    }

    /**
     * The room where the damage occurred.
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    /**
     * The category of the damaged item.
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * The status timeline for the complaint.
     */
    public function logs(): HasMany
    {
        return $this->hasMany(ComplaintLog::class)
            ->orderBy('created_at')
            ->orderBy('id');
    }
}
