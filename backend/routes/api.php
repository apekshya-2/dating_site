<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\MatchmakingController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProfileInterestsController;
use App\Http\Controllers\AdminController;

/*
|--------------------------------------------------------------------------
| 🔓 PUBLIC ROUTES
|--------------------------------------------------------------------------
*/

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| 🔐 AUTHENTICATED USER ROUTES
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    // 👤 user
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // 🧑 profile
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/interests', [ProfileInterestsController::class, 'update']);
    Route::get('/users/{user}/profile', [ProfileController::class, 'showPublic']);

    // ❤️ matchmaking
    Route::get('/matches', [MatchmakingController::class, 'index']);

    // 💬 chat
    Route::get('/conversations', [ChatController::class, 'conversations']);
    Route::post('/conversations', [ChatController::class, 'start']);
    Route::get('/conversations/{conversation}', [ChatController::class, 'show']);
    Route::get('/conversations/{conversation}/messages', [ChatController::class, 'messages']);
    Route::post('/conversations/{conversation}/messages', [ChatController::class, 'send']);

    // Route::get('/users', [AdminController::class, 'users']);
    // Route::put('/users/{id}', [AdminController::class, 'update']);
    // Route::delete('/users/{id}', [AdminController::class, 'delete']);
});
Route::middleware(['auth:sanctum'])->prefix('admin')->group(function () {

    Route::get('/users', [AdminController::class, 'users']);
    Route::put('/users/{id}', [AdminController::class, 'update']);
    Route::delete('/users/{id}', [AdminController::class, 'delete']);

});