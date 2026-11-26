<?php

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\RoomResource;
use App\Http\Resources\UserResource;
use App\Models\Category;
use App\Models\Room;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReferenceController extends Controller
{
    /**
     * Return reference data used by complaint forms.
     */
    public function index(Request $request): JsonResponse
    {
        $rooms = Room::query()->orderBy('name')->get();
        $categories = Category::query()->orderBy('name')->get();
        $technicians = User::query()
            ->where('role', UserRole::Teknisi->value)
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => [
                'rooms' => RoomResource::collection($rooms)->resolve($request),
                'categories' => CategoryResource::collection($categories)->resolve($request),
                'technicians' => UserResource::collection($technicians)->resolve($request),
            ],
        ]);
    }
}
