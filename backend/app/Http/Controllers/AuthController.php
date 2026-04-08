<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserAccountResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * User data + interest keys
     */
    private function accountWithKeys(User $user): array
    {
        return array_merge(
            (new UserAccountResource($user))->resolve(),
            ['interest_keys' => config('matchmaking.interest_keys')],
        );
    }

    /**
     * 🔐 REGISTER
     */
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'min:8', 'confirmed'],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']), // 🔥 FIXED
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $this->accountWithKeys($user),
            'token' => $token,
        ], 201);
    }

    /**
     * 🔑 LOGIN (ADMIN + USER)
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Invalid credentials'
            ], 401);
        }

        // 🔑 create token
        $token = $user->createToken('auth_token')->plainTextToken;

        // 🔥 ADMIN CHECK
        if ($user->role === 'admin') {
            return response()->json([
                'user' => $user,
                'token' => $token,
                'redirect' => '/admin/dashboard'
            ]);
        }

        return response()->json([
            'user' => $user,
            'token' => $token,
            'redirect' => '/dashboard'
        ]);
    }

    /**
     * 🚪 LOGOUT
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out']);
    }

    /**
     * 👤 CURRENT USER
     */
    public function user(Request $request)
    {
        return response()->json($this->accountWithKeys($request->user()));
    }
}