<?php

namespace App\Services;

use App\Enums\ComplaintStatus;
use App\Enums\UserRole;
use App\Models\Complaint;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Throwable;

class ComplaintService
{
    /**
     * The relations returned with a complaint.
     *
     * @var list<string>
     */
    private const RELATIONS = ['user', 'technician', 'room', 'category', 'logs.user'];

    /**
     * Paginate complaints visible to the given user.
     *
     * @param  array{status?: string|null, urgency?: string|null, room_id?: int|null, search?: string|null}  $filters
     */
    public function paginateForUser(User $user, array $filters): LengthAwarePaginator
    {
        $query = $this->visibleQueryFor($user)
            ->with(['user', 'technician', 'room', 'category'])
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['urgency'])) {
            $query->where('urgency', $filters['urgency']);
        }

        if (! empty($filters['room_id'])) {
            $query->where('room_id', $filters['room_id']);
        }

        if (! empty($filters['search'])) {
            $search = $filters['search'];

            $query->where(function (Builder $builder) use ($search): void {
                $builder->where('ticket_code', 'like', "%{$search}%")
                    ->orWhere('item_name', 'like', "%{$search}%");
            });
        }

        return $query->paginate(10)->withQueryString();
    }

    /**
     * Find a complaint and ensure it is visible to the given user.
     */
    public function findForUser(User $user, int $complaintId): Complaint
    {
        $complaint = Complaint::with(self::RELATIONS)->findOrFail($complaintId);

        if ($user->role === UserRole::Admin) {
            return $complaint;
        }

        if ($user->role === UserRole::Pelapor && $complaint->user_id === $user->id) {
            return $complaint;
        }

        if ($user->role === UserRole::Teknisi && $complaint->technician_id === $user->id) {
            return $complaint;
        }

        throw new AccessDeniedHttpException('Anda tidak memiliki akses ke tiket ini.');
    }

    /**
     * Build dashboard statistics and the latest complaints for a user.
     *
     * @return array{stats: array<string, int>, latest_complaints: Collection<int, Complaint>}
     */
    public function dashboardForUser(User $user): array
    {
        $query = $this->visibleQueryFor($user);

        $statusCounts = (clone $query)
            ->select('status')
            ->selectRaw('COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $stats = ['total' => (clone $query)->count()];

        foreach (ComplaintStatus::cases() as $status) {
            $stats[$status->value] = (int) ($statusCounts[$status->value] ?? 0);
        }

        $latestComplaints = (clone $query)
            ->with(['user', 'technician', 'room', 'category'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        return [
            'stats' => $stats,
            'latest_complaints' => $latestComplaints,
        ];
    }

    /**
     * Create a new complaint and its initial timeline entry.
     *
     * @param  array{room_id: int, category_id: int, item_name: string, description: string, urgency: string}  $data
     */
    public function create(User $user, array $data, UploadedFile $photoBefore): Complaint
    {
        $photoPath = $photoBefore->store('complaints/before', 'public');

        if ($photoPath === false) {
            throw new RuntimeException('Foto kerusakan gagal disimpan.');
        }

        try {
            return DB::transaction(function () use ($user, $data, $photoPath): Complaint {
                $complaint = Complaint::create([
                    'ticket_code' => Complaint::generateTicketCode(),
                    'user_id' => $user->id,
                    'room_id' => $data['room_id'],
                    'category_id' => $data['category_id'],
                    'item_name' => $data['item_name'],
                    'description' => $data['description'],
                    'urgency' => $data['urgency'],
                    'photo_before' => $photoPath,
                    'status' => ComplaintStatus::Pending,
                ]);

                $this->addLog(
                    $complaint,
                    $user,
                    ComplaintStatus::Pending,
                    'Laporan dibuat dan menunggu verifikasi admin.',
                );

                return $complaint->load(self::RELATIONS);
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($photoPath);

            throw $exception;
        }
    }

    /**
     * Validate a pending complaint and assign it to a technician.
     */
    public function assign(Complaint $complaint, User $admin, int $technicianId, ?string $adminNote): Complaint
    {
        $this->ensureStatus(
            $complaint,
            ComplaintStatus::Pending,
            'Hanya laporan berstatus menunggu yang dapat divalidasi.',
        );

        $technician = User::query()
            ->whereKey($technicianId)
            ->where('role', UserRole::Teknisi->value)
            ->firstOrFail();

        return DB::transaction(function () use ($complaint, $admin, $technician, $adminNote): Complaint {
            $complaint->update([
                'technician_id' => $technician->id,
                'admin_note' => $adminNote ?? $complaint->admin_note,
                'status' => ComplaintStatus::Pending,
            ]);

            $note = "Laporan divalidasi dan ditugaskan kepada {$technician->name}.";

            if ($adminNote !== null) {
                $note .= " Catatan admin: {$adminNote}";
            }

            $this->addLog($complaint, $admin, ComplaintStatus::Pending, $note);

            return $complaint->refresh()->load(self::RELATIONS);
        });
    }

    /**
     * Reject a pending complaint.
     */
    public function reject(Complaint $complaint, User $admin, string $adminNote): Complaint
    {
        $this->ensureStatus(
            $complaint,
            ComplaintStatus::Pending,
            'Hanya laporan berstatus menunggu yang dapat ditolak.',
        );

        return DB::transaction(function () use ($complaint, $admin, $adminNote): Complaint {
            $complaint->update([
                'status' => ComplaintStatus::Rejected,
                'admin_note' => $adminNote,
                'resolved_at' => null,
            ]);

            $this->addLog($complaint, $admin, ComplaintStatus::Rejected, $adminNote);

            return $complaint->refresh()->load(self::RELATIONS);
        });
    }

    /**
     * Mark an assigned complaint as being worked on.
     */
    public function start(Complaint $complaint, User $technician): Complaint
    {
        $this->ensureAssignedTechnician($complaint, $technician);
        $this->ensureStatus(
            $complaint,
            ComplaintStatus::Pending,
            'Hanya tiket yang sudah divalidasi dan belum dikerjakan yang dapat dimulai.',
        );

        return DB::transaction(function () use ($complaint, $technician): Complaint {
            $complaint->update(['status' => ComplaintStatus::InProgress]);

            $this->addLog(
                $complaint,
                $technician,
                ComplaintStatus::InProgress,
                'Teknisi mulai menangani laporan.',
            );

            return $complaint->refresh()->load(self::RELATIONS);
        });
    }

    /**
     * Resolve an in-progress complaint with photo evidence.
     */
    public function resolve(
        Complaint $complaint,
        User $technician,
        UploadedFile $photoAfter,
        string $note,
    ): Complaint {
        $this->ensureAssignedTechnician($complaint, $technician);
        $this->ensureStatus(
            $complaint,
            ComplaintStatus::InProgress,
            'Hanya tiket yang sedang dikerjakan yang dapat diselesaikan.',
        );

        $photoPath = $photoAfter->store('complaints/after', 'public');

        if ($photoPath === false) {
            throw new RuntimeException('Foto hasil perbaikan gagal disimpan.');
        }

        try {
            return DB::transaction(function () use ($complaint, $technician, $photoPath, $note): Complaint {
                $complaint->update([
                    'status' => ComplaintStatus::Resolved,
                    'photo_after' => $photoPath,
                    'resolved_at' => now(),
                ]);

                $this->addLog($complaint, $technician, ComplaintStatus::Resolved, $note);

                return $complaint->refresh()->load(self::RELATIONS);
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($photoPath);

            throw $exception;
        }
    }

    /**
     * Build the query containing only complaints visible to the user.
     */
    private function visibleQueryFor(User $user): Builder
    {
        $query = Complaint::query();

        return match ($user->role) {
            UserRole::Admin => $query,
            UserRole::Teknisi => $query->where('technician_id', $user->id),
            UserRole::Pelapor => $query->where('user_id', $user->id),
        };
    }

    /**
     * Ensure the complaint is currently assigned to the given technician.
     */
    private function ensureAssignedTechnician(Complaint $complaint, User $technician): void
    {
        if ($complaint->technician_id !== $technician->id) {
            throw new AccessDeniedHttpException('Tiket ini tidak ditugaskan kepada Anda.');
        }
    }

    /**
     * Ensure the complaint is in the expected status.
     */
    private function ensureStatus(Complaint $complaint, ComplaintStatus $expected, string $message): void
    {
        if ($complaint->status !== $expected) {
            throw ValidationException::withMessages([
                'status' => [$message],
            ]);
        }
    }

    /**
     * Append an entry to the complaint timeline.
     */
    private function addLog(
        Complaint $complaint,
        User $user,
        ComplaintStatus $status,
        string $note,
    ): void {
        $complaint->logs()->create([
            'user_id' => $user->id,
            'status' => $status,
            'note' => $note,
        ]);
    }
}
