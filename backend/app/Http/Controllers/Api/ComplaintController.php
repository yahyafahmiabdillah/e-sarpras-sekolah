<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AssignComplaintRequest;
use App\Http\Requests\ComplaintIndexRequest;
use App\Http\Requests\RejectComplaintRequest;
use App\Http\Requests\ResolveComplaintRequest;
use App\Http\Requests\StoreComplaintRequest;
use App\Http\Resources\ComplaintResource;
use App\Models\Complaint;
use App\Services\ComplaintService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ComplaintController extends Controller
{
    /**
     * Display a role-filtered list of complaints.
     */
    public function index(
        ComplaintIndexRequest $request,
        ComplaintService $complaintService,
    ): AnonymousResourceCollection {
        $complaints = $complaintService->paginateForUser(
            $request->user(),
            $request->validated(),
        );

        return ComplaintResource::collection($complaints);
    }

    /**
     * Display a complaint with its complete timeline.
     */
    public function show(
        Request $request,
        int $id,
        ComplaintService $complaintService,
    ): ComplaintResource {
        $complaint = $complaintService->findForUser($request->user(), $id);

        return new ComplaintResource($complaint);
    }

    /**
     * Store a newly reported complaint.
     */
    public function store(
        StoreComplaintRequest $request,
        ComplaintService $complaintService,
    ): JsonResponse {
        $complaint = $complaintService->create(
            $request->user(),
            $request->safe()->except('photo_before'),
            $request->file('photo_before'),
        );

        return response()->json([
            'message' => 'Laporan berhasil dibuat.',
            'data' => new ComplaintResource($complaint),
        ], 201);
    }

    /**
     * Validate a complaint and assign a technician.
     */
    public function assign(
        AssignComplaintRequest $request,
        Complaint $complaint,
        ComplaintService $complaintService,
    ): JsonResponse {
        $data = $request->validated();

        $complaint = $complaintService->assign(
            $complaint,
            $request->user(),
            $data['technician_id'],
            $data['admin_note'] ?? null,
        );

        return response()->json([
            'message' => 'Laporan berhasil divalidasi dan ditugaskan.',
            'data' => new ComplaintResource($complaint),
        ]);
    }

    /**
     * Reject a complaint with an admin note.
     */
    public function reject(
        RejectComplaintRequest $request,
        Complaint $complaint,
        ComplaintService $complaintService,
    ): JsonResponse {
        $complaint = $complaintService->reject(
            $complaint,
            $request->user(),
            $request->validated('admin_note'),
        );

        return response()->json([
            'message' => 'Laporan berhasil ditolak.',
            'data' => new ComplaintResource($complaint),
        ]);
    }

    /**
     * Start working on an assigned complaint.
     */
    public function start(
        Request $request,
        Complaint $complaint,
        ComplaintService $complaintService,
    ): JsonResponse {
        $complaint = $complaintService->start($complaint, $request->user());

        return response()->json([
            'message' => 'Pengerjaan tiket dimulai.',
            'data' => new ComplaintResource($complaint),
        ]);
    }

    /**
     * Resolve a complaint with photo evidence and a note.
     */
    public function resolve(
        ResolveComplaintRequest $request,
        Complaint $complaint,
        ComplaintService $complaintService,
    ): JsonResponse {
        $complaint = $complaintService->resolve(
            $complaint,
            $request->user(),
            $request->file('photo_after'),
            $request->validated('note'),
        );

        return response()->json([
            'message' => 'Tiket berhasil diselesaikan.',
            'data' => new ComplaintResource($complaint),
        ]);
    }
}
