<?php

namespace Tests\Feature\Api;

use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Complaint;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_manage_rooms_and_categories(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        Sanctum::actingAs($admin);

        $room = $this->postJson('/api/admin/rooms', [
            'name' => 'Ruang Multimedia',
            'location_detail' => 'Gedung C Lantai 2',
        ])
            ->assertCreated()
            ->assertJsonPath('data.name', 'Ruang Multimedia')
            ->json('data');

        $this->putJson("/api/admin/rooms/{$room['id']}", [
            'name' => 'Ruang Multimedia Baru',
            'location_detail' => 'Gedung C Lantai 3',
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Ruang Multimedia Baru');

        $this->deleteJson("/api/admin/rooms/{$room['id']}")->assertOk();
        $this->assertDatabaseMissing('rooms', ['id' => $room['id']]);

        $category = $this->postJson('/api/admin/categories', [
            'name' => 'Peralatan Olahraga',
        ])
            ->assertCreated()
            ->json('data');

        $this->putJson("/api/admin/categories/{$category['id']}", [
            'name' => 'Sarana Olahraga',
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Sarana Olahraga');

        $this->deleteJson("/api/admin/categories/{$category['id']}")->assertOk();
        $this->assertDatabaseMissing('categories', ['id' => $category['id']]);
    }

    public function test_master_data_with_ticket_history_cannot_be_deleted(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $reporter = User::factory()->create(['role' => UserRole::Pelapor]);
        $room = Room::factory()->create();
        $category = Category::factory()->create();

        Complaint::factory()->create([
            'user_id' => $reporter->id,
            'room_id' => $room->id,
            'category_id' => $category->id,
        ]);

        Sanctum::actingAs($admin);

        $this->deleteJson("/api/admin/rooms/{$room->id}")->assertUnprocessable();
        $this->deleteJson("/api/admin/categories/{$category->id}")->assertUnprocessable();
    }

    public function test_admin_can_manage_users(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        Sanctum::actingAs($admin);

        $user = $this->postJson('/api/admin/users', [
            'name' => 'Teknisi Baru',
            'email' => 'teknisi.baru@sekolah.sch.id',
            'password' => 'rahasia123',
            'role' => UserRole::Teknisi->value,
            'identity_info' => 'Teknisi Jaringan',
        ])
            ->assertCreated()
            ->assertJsonPath('data.role', 'teknisi')
            ->json('data');

        $created = User::query()->findOrFail($user['id']);
        $this->assertTrue(Hash::check('rahasia123', $created->password));

        $this->putJson("/api/admin/users/{$user['id']}", [
            'name' => 'Teknisi Baru Diperbarui',
            'email' => 'teknisi.baru@sekolah.sch.id',
            'role' => UserRole::Pelapor->value,
            'identity_info' => 'Kelas XI RPL 1',
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Teknisi Baru Diperbarui')
            ->assertJsonPath('data.role', 'pelapor');

        $created->refresh();
        $this->assertTrue(Hash::check('rahasia123', $created->password));

        $this->deleteJson("/api/admin/users/{$user['id']}")->assertOk();
        $this->assertDatabaseMissing('users', ['id' => $user['id']]);

        $this->deleteJson("/api/admin/users/{$admin->id}")
            ->assertUnprocessable();
    }

    public function test_references_return_rooms_categories_and_technicians(): void
    {
        $reporter = User::factory()->create(['role' => UserRole::Pelapor]);
        Room::factory()->count(2)->create();
        Category::factory()->count(2)->create();
        User::factory()->create(['role' => UserRole::Teknisi]);
        User::factory()->create(['role' => UserRole::Teknisi]);
        User::factory()->create(['role' => UserRole::Pelapor]);

        Sanctum::actingAs($reporter);

        $this->getJson('/api/references')
            ->assertOk()
            ->assertJsonCount(2, 'data.rooms')
            ->assertJsonCount(2, 'data.categories')
            ->assertJsonCount(2, 'data.technicians')
            ->assertJsonPath('data.technicians.0.role', 'teknisi');
    }
}
