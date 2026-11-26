<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRoomRequest;
use App\Http\Requests\UpdateRoomRequest;
use App\Http\Resources\RoomResource;
use App\Models\Room;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class RoomController extends Controller
{
    /**
     * Display all rooms.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $rooms = Room::query()->withCount('complaints')->orderBy('name')->get();

        return RoomResource::collection($rooms);
    }

    /**
     * Store a new room.
     */
    public function store(StoreRoomRequest $request): JsonResponse
    {
        $room = Room::create($request->validated());

        return response()->json([
            'message' => 'Ruangan berhasil ditambahkan.',
            'data' => new RoomResource($room),
        ], 201);
    }

    /**
     * Update an existing room.
     */
    public function update(UpdateRoomRequest $request, Room $room): JsonResponse
    {
        $room->update($request->validated());

        return response()->json([
            'message' => 'Ruangan berhasil diperbarui.',
            'data' => new RoomResource($room->refresh()),
        ]);
    }

    /**
     * Delete a room that has no complaint history.
     */
    public function destroy(Room $room): JsonResponse
    {
        if ($room->complaints()->exists()) {
            return response()->json([
                'message' => 'Ruangan tidak dapat dihapus karena sudah memiliki riwayat tiket.',
            ], 422);
        }

        $room->delete();

        return response()->json([
            'message' => 'Ruangan berhasil dihapus.',
        ]);
    }
}
