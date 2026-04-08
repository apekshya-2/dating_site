<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfileRequest;
use App\Http\Resources\PublicProfileResource;
use App\Http\Resources\UserAccountResource;
use App\Models\User;

class ProfileController extends Controller
{
    public function update(UpdateProfileRequest $request)
    {
        $user = $request->user();
        $user->fill($request->validated());
        $user->save();

        return response()->json([
            'message' => 'Profile updated.',
            'user' => (new UserAccountResource($user->fresh()))->resolve(),
        ]);
    }

    public function showPublic(User $user)
    {
        return response()->json((new PublicProfileResource($user))->resolve());
    }
}
