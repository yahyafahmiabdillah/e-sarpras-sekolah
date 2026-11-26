<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserController extends Controller
{
    /**
     * Display all user accounts.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $users = User::query()->orderBy('name')->get();

        return UserResource::collection($users);
    }

    /**
     * Store a new user account.
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        return response()->json([
            'message' => 'Akun pengguna berhasil ditambahkan.',
            'data' => new UserResource($user),
        ], 201);
    }

    /**
     * Update an existing user account.
     */
    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $data = $request->validated();

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->update($data);

        return response()->json([
            'message' => 'Akun pengguna berhasil diperbarui.',
            'data' => new UserResource($user->refresh()),
        ]);
    }

    /**
     * Delete a user account that has no ticket history.
     */
    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($request->user()->is($user)) {
            return response()->json([
                'message' => 'Anda tidak dapat menghapus akun sendiri.',
            ], 422);
        }

        if (
            $user->complaints()->exists()
            || $user->assignedComplaints()->exists()
            || $user->complaintLogs()->exists()
        ) {
            return response()->json([
                'message' => 'Akun tidak dapat dihapus karena sudah memiliki riwayat tiket.',
            ], 422);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'message' => 'Akun pengguna berhasil dihapus.',
        ]);
    }
}
