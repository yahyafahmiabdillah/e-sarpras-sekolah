<?php

namespace Tests\Feature\Api;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_login_and_fetch_profile(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@sekolah.sch.id',
            'role' => UserRole::Admin,
            'identity_info' => 'Staff Sarpras',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonPath('data.user.email', $user->email)
            ->assertJsonPath('data.user.role', 'admin')
            ->assertJsonStructure([
                'message',
                'data' => ['token', 'token_type', 'user' => ['id', 'name', 'email', 'role']],
            ]);

        $token = $response->json('data.token');

        $this->withToken($token)
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', $user->email);

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/me')
            ->assertUnauthorized();
    }

    public function test_invalid_credentials_are_rejected(): void
    {
        User::factory()->create(['email' => 'guru@sekolah.sch.id']);

        $this->postJson('/api/login', [
            'email' => 'guru@sekolah.sch.id',
            'password' => 'password-salah',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_guest_cannot_access_protected_endpoints(): void
    {
        $this->getJson('/api/complaints')->assertUnauthorized();
        $this->getJson('/api/dashboard/stats')->assertUnauthorized();
        $this->get('/api/complaints')->assertUnauthorized();
    }

    public function test_non_admin_cannot_access_admin_endpoints(): void
    {
        $reporter = User::factory()->create(['role' => UserRole::Pelapor]);
        $technician = User::factory()->create(['role' => UserRole::Teknisi]);

        $this->actingAs($reporter)
            ->getJson('/api/admin/rooms')
            ->assertForbidden();

        $this->actingAs($technician)
            ->getJson('/api/admin/users')
            ->assertForbidden();
    }
}
