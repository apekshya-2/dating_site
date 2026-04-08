<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\User */
class UserAccountResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'email_verified_at' => $this->email_verified_at?->toIso8601String(),
            'profile' => [
                'bio' => $this->bio,
                'birthdate' => $this->birthdate?->format('Y-m-d'),
                'age' => $this->birthdate?->age,
                'gender' => $this->gender,
                'city' => $this->city,
                'country' => $this->country,
                'avatar_url' => $this->avatar_url,
                'interests' => $this->interest_vector,
            ],
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
