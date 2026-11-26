<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ComplaintResource;
use App\Services\ComplaintService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Return role-aware ticket statistics and the five latest complaints.
     */
    public function stats(Request $request, ComplaintService $complaintService): JsonResponse
    {
        $dashboard = $complaintService->dashboardForUser($request->user());

        return response()->json([
            'data' => [
                'stats' => $dashboard['stats'],
                'latest_complaints' => ComplaintResource::collection(
                    $dashboard['latest_complaints'],
                )->resolve($request),
            ],
        ]);
    }
}
