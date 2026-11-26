<?php

namespace Tests\Feature\Api;

use App\Enums\ComplaintStatus;
use App\Enums\UrgencyLevel;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Complaint;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ComplaintApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_reporter_can_create_complaint_with_photo(): void
    {
        Storage::fake('public');

        $reporter = User::factory()->create(['role' => UserRole::Pelapor]);
        $room = Room::factory()->create();
        $category = Category::factory()->create();

        Sanctum::actingAs($reporter);

        $response = $this->post('/api/complaints', [
            'room_id' => $room->id,
            'category_id' => $category->id,
            'item_name' => 'Proyektor Rusak',
            'description' => 'Proyektor tidak menyala saat dinyalakan.',
            'urgency' => UrgencyLevel::High->value,
            'photo_before' => UploadedFile::fake()->image('kerusakan.jpg', 800, 600)->size(1024),
        ], ['Accept' => 'application/json']);

        $response
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.item_name', 'Proyektor Rusak')
            ->assertJsonPath('data.logs.0.status', 'pending');

        $complaint = Complaint::query()->firstOrFail();

        $this->assertMatchesRegularExpression('/^SRP-\d{6}-001$/', $complaint->ticket_code);
        $this->assertSame($reporter->id, $complaint->user_id);
        Storage::disk('public')->assertExists($complaint->photo_before);
        $this->assertStringContainsString(
            '/storage/'.$complaint->photo_before,
            $response->json('data.photo_before_url'),
        );
        $this->assertDatabaseHas('complaint_logs', [
            'complaint_id' => $complaint->id,
            'user_id' => $reporter->id,
            'status' => ComplaintStatus::Pending->value,
        ]);
    }

    public function test_photo_is_required_and_limited_to_images(): void
    {
        $reporter = User::factory()->create(['role' => UserRole::Pelapor]);
        $room = Room::factory()->create();
        $category = Category::factory()->create();

        Sanctum::actingAs($reporter);

        $this->post('/api/complaints', [
            'room_id' => $room->id,
            'category_id' => $category->id,
            'item_name' => 'Proyektor Rusak',
            'description' => 'Proyektor tidak menyala.',
            'urgency' => UrgencyLevel::Low->value,
        ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('photo_before');

        $this->post('/api/complaints', [
            'room_id' => $room->id,
            'category_id' => $category->id,
            'item_name' => 'Proyektor Rusak',
            'description' => 'Proyektor tidak menyala.',
            'urgency' => UrgencyLevel::Low->value,
            'photo_before' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
        ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('photo_before');
    }

    public function test_complaint_visibility_follows_the_user_role(): void
    {
        $reporterA = User::factory()->create(['role' => UserRole::Pelapor]);
        $reporterB = User::factory()->create(['role' => UserRole::Pelapor]);
        $technician = User::factory()->create(['role' => UserRole::Teknisi]);
        $admin = User::factory()->create(['role' => UserRole::Admin]);

        $complaintA = $this->makeComplaint($reporterA);
        $complaintB = $this->makeComplaint($reporterB);
        $this->makeComplaint($reporterA, [
            'technician_id' => $technician->id,
            'status' => ComplaintStatus::InProgress,
        ]);

        Sanctum::actingAs($reporterA);
        $this->getJson('/api/complaints')->assertOk()->assertJsonCount(2, 'data');
        $this->getJson("/api/complaints/{$complaintB->id}")->assertForbidden();

        Sanctum::actingAs($reporterB);
        $this->getJson('/api/complaints')->assertOk()->assertJsonCount(1, 'data');

        Sanctum::actingAs($technician);
        $this->getJson('/api/complaints')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson("/api/complaints/{$complaintA->id}")->assertForbidden();

        Sanctum::actingAs($admin);
        $this->getJson('/api/complaints')->assertOk()->assertJsonCount(3, 'data');
        $this->getJson("/api/complaints/{$complaintB->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $complaintB->id)
            ->assertJsonStructure([
                'data' => [
                    'user',
                    'technician',
                    'room',
                    'category',
                    'logs',
                    'photo_before_url',
                    'photo_after_url',
                ],
            ]);
    }

    public function test_complaint_list_supports_filters_and_search(): void
    {
        $reporter = User::factory()->create(['role' => UserRole::Pelapor]);
        $roomX = Room::factory()->create();
        $roomY = Room::factory()->create();
        $category = Category::factory()->create();

        $this->makeComplaint($reporter, [
            'room_id' => $roomX->id,
            'category_id' => $category->id,
            'item_name' => 'Proyektor Kelas',
            'status' => ComplaintStatus::Pending,
            'urgency' => UrgencyLevel::High,
        ]);
        $this->makeComplaint($reporter, [
            'room_id' => $roomX->id,
            'category_id' => $category->id,
            'item_name' => 'Kursi Patah',
            'status' => ComplaintStatus::Resolved,
            'urgency' => UrgencyLevel::Low,
        ]);
        $this->makeComplaint($reporter, [
            'room_id' => $roomY->id,
            'category_id' => $category->id,
            'item_name' => 'AC Tidak Dingin',
            'status' => ComplaintStatus::Pending,
            'urgency' => UrgencyLevel::Medium,
        ]);

        Sanctum::actingAs($reporter);

        $this->getJson('/api/complaints?status=pending&urgency=high&room_id='.$roomX->id.'&search=Proyektor')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.item_name', 'Proyektor Kelas');

        $this->getJson('/api/complaints?search=Kursi')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/complaints?status=invalid')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('status');
    }

    public function test_admin_can_assign_and_technician_can_start_and_resolve(): void
    {
        Storage::fake('public');

        $reporter = User::factory()->create(['role' => UserRole::Pelapor]);
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $technician = User::factory()->create(['role' => UserRole::Teknisi]);
        $complaint = $this->makeComplaint($reporter);

        Sanctum::actingAs($admin);
        $this->patchJson("/api/complaints/{$complaint->id}/assign", [
            'technician_id' => $technician->id,
            'admin_note' => 'Mohon dicek hari ini.',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.technician_id', $technician->id);

        $this->assertDatabaseHas('complaint_logs', [
            'complaint_id' => $complaint->id,
            'status' => ComplaintStatus::Pending->value,
            'user_id' => $admin->id,
        ]);

        Sanctum::actingAs($technician);
        $this->getJson('/api/complaints')->assertOk()->assertJsonCount(1, 'data');

        $this->patchJson("/api/complaints/{$complaint->id}/start")
            ->assertOk()
            ->assertJsonPath('data.status', 'in_progress');

        $response = $this->post("/api/complaints/{$complaint->id}/resolve", [
            'photo_after' => UploadedFile::fake()->image('selesai.jpg', 800, 600)->size(1024),
            'note' => 'Komponen sudah diganti dan diuji.',
        ], ['Accept' => 'application/json']);

        $response
            ->assertOk()
            ->assertJsonPath('data.status', 'resolved')
            ->assertJsonPath('data.logs.2.status', 'resolved');

        $complaint->refresh();

        $this->assertNotNull($complaint->resolved_at);
        $this->assertNotNull($complaint->photo_after);
        Storage::disk('public')->assertExists($complaint->photo_after);
        $this->assertCount(3, $complaint->logs);
        $this->assertStringContainsString(
            '/storage/'.$complaint->photo_after,
            $response->json('data.photo_after_url'),
        );

        $this->post("/api/complaints/{$complaint->id}/resolve", [
            'photo_after' => UploadedFile::fake()->image('selesai-2.jpg'),
            'note' => 'Percobaan kedua.',
        ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('status');
    }

    public function test_admin_can_reject_and_note_is_required(): void
    {
        $reporter = User::factory()->create(['role' => UserRole::Pelapor]);
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $complaint = $this->makeComplaint($reporter);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/complaints/{$complaint->id}/reject", [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('admin_note');

        $this->patchJson("/api/complaints/{$complaint->id}/reject", [
            'admin_note' => 'Laporan duplikat dengan tiket sebelumnya.',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'rejected');

        $this->assertDatabaseHas('complaint_logs', [
            'complaint_id' => $complaint->id,
            'status' => ComplaintStatus::Rejected->value,
            'note' => 'Laporan duplikat dengan tiket sebelumnya.',
        ]);
    }

    public function test_only_the_assigned_technician_can_process_a_ticket(): void
    {
        $reporter = User::factory()->create(['role' => UserRole::Pelapor]);
        $technician = User::factory()->create(['role' => UserRole::Teknisi]);
        $otherTechnician = User::factory()->create(['role' => UserRole::Teknisi]);
        $complaint = $this->makeComplaint($reporter, [
            'technician_id' => $technician->id,
        ]);

        Sanctum::actingAs($otherTechnician);
        $this->patchJson("/api/complaints/{$complaint->id}/start")->assertForbidden();

        Sanctum::actingAs($reporter);
        $this->patchJson("/api/complaints/{$complaint->id}/assign", [
            'technician_id' => $technician->id,
        ])->assertForbidden();
    }

    public function test_dashboard_statistics_are_scoped_by_role(): void
    {
        $reporterA = User::factory()->create(['role' => UserRole::Pelapor]);
        $reporterB = User::factory()->create(['role' => UserRole::Pelapor]);
        $technician = User::factory()->create(['role' => UserRole::Teknisi]);
        $admin = User::factory()->create(['role' => UserRole::Admin]);

        $this->makeComplaint($reporterA, ['status' => ComplaintStatus::Pending]);
        $this->makeComplaint($reporterA, ['status' => ComplaintStatus::Resolved]);
        $this->makeComplaint($reporterB, [
            'status' => ComplaintStatus::InProgress,
            'technician_id' => $technician->id,
        ]);

        Sanctum::actingAs($reporterA);
        $this->getJson('/api/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('data.stats.total', 2)
            ->assertJsonPath('data.stats.pending', 1)
            ->assertJsonPath('data.stats.resolved', 1)
            ->assertJsonPath('data.stats.in_progress', 0)
            ->assertJsonCount(2, 'data.latest_complaints');

        Sanctum::actingAs($technician);
        $this->getJson('/api/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('data.stats.total', 1)
            ->assertJsonPath('data.stats.in_progress', 1);

        Sanctum::actingAs($admin);
        $this->getJson('/api/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('data.stats.total', 3);
    }

    /**
     * Create a complaint for the given reporter.
     *
     * @param  array<string, mixed>  $overrides
     */
    private function makeComplaint(User $reporter, array $overrides = []): Complaint
    {
        $roomId = $overrides['room_id'] ?? Room::factory()->create()->id;
        $categoryId = $overrides['category_id'] ?? Category::factory()->create()->id;

        return Complaint::factory()->create(array_merge([
            'user_id' => $reporter->id,
            'room_id' => $roomId,
            'category_id' => $categoryId,
            'status' => ComplaintStatus::Pending,
            'urgency' => UrgencyLevel::Medium,
            'photo_before' => 'complaints/before/test.jpg',
        ], $overrides));
    }
}
