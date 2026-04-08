<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\User */
class PublicProfileResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'profile' => [
                'bio' => $this->bio,
                'age' => $this->birthdate?->age,
                'gender' => $this->gender,
                'city' => $this->city,
                'country' => $this->country,
                'avatar_url' => $this->avatar_url,
                'interests' => $this->interest_vector,
            ],
        ];
    }
}
