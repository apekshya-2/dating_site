<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    private function checkAdmin()
    {
        if (!auth()->check()) {
            abort(401, 'Not logged in');
        }

        if (auth()->user()->role !== 'admin') {
            abort(403, 'Not admin');
        }
    }

    // 👤 get all users
    public function users()
    {
        $this->checkAdmin();
        return response()->json(User::latest()->get());
    }

    // ✏️ update user
    public function update(Request $request, $id)
    {
        $this->checkAdmin();

        $user = User::findOrFail($id);

        $user->update([
            'name' => $request->name,
            'email' => $request->email,
        ]);

        return response()->json(['message' => 'User updated']);
    }

    // 🗑️ delete user
    public function delete($id)
    {
        $this->checkAdmin();

        $user = User::findOrFail($id);
        $user->delete();

        return response()->json(['message' => 'User deleted']);
    }
}