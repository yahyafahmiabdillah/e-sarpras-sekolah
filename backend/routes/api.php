<?php

use App\Http\Controllers\Api\Admin\CategoryController;
use App\Http\Controllers\Api\Admin\RoomController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ComplaintController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ReferenceController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/references', [ReferenceController::class, 'index']);

    Route::get('/complaints', [ComplaintController::class, 'index']);
    Route::get('/complaints/{id}', [ComplaintController::class, 'show'])->whereNumber('id');
    Route::post('/complaints', [ComplaintController::class, 'store'])->middleware('role:pelapor');

    Route::prefix('admin')->middleware('role:admin')->group(function (): void {
        Route::apiResource('rooms', RoomController::class)->except(['show']);
        Route::apiResource('categories', CategoryController::class)->except(['show']);
        Route::apiResource('users', UserController::class)->except(['show']);
    });

    Route::patch('/complaints/{complaint}/assign', [ComplaintController::class, 'assign'])
        ->middleware('role:admin');
    Route::patch('/complaints/{complaint}/reject', [ComplaintController::class, 'reject'])
        ->middleware('role:admin');
    Route::patch('/complaints/{complaint}/start', [ComplaintController::class, 'start'])
        ->middleware('role:teknisi');
    Route::post('/complaints/{complaint}/resolve', [ComplaintController::class, 'resolve'])
        ->middleware('role:teknisi');
});
