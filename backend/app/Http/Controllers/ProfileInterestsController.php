<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateInterestsRequest;

class ProfileInterestsController extends Controller
{
    public function update(UpdateInterestsRequest $request)
    {
        $user = $request->user();
        $user->interest_vector = $request->validated('interests');
        $user->save();

        return response()->json([
            'message' => 'Interests updated.',
            'interests' => $user->interest_vector,
        ]);
    }
}
