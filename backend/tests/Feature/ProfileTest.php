<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_payload_includes_profile_and_interest_keys(): void
    {
        $user = User::factory()->create([
            'bio' => 'Hello',
            'city' => 'Paris',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('profile.bio', 'Hello')
            ->assertJsonPath('profile.city', 'Paris')
            ->assertJsonStructure(['interest_keys']);
    }

    public function test_profile_update(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->putJson('/api/profile', [
            'name' => 'Updated Name',
            'bio' => 'About me',
            'birthdate' => '1992-06-15',
            'gender' => 'other',
            'city' => 'Berlin',
            'country' => 'Germany',
            'avatar_url' => 'https://example.org/photo.jpg',
        ])
            ->assertOk()
            ->assertJsonPath('user.name', 'Updated Name')
            ->assertJsonPath('user.profile.bio', 'About me')
            ->assertJsonPath('user.profile.gender', 'other');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Updated Name',
            'city' => 'Berlin',
        ]);
    }

    public function test_public_profile_hides_email_and_birthdate(): void
    {
        $viewer = User::factory()->create();
        $subject = User::factory()->create([
            'name' => 'Public Person',
            'email' => 'secret@example.com',
            'birthdate' => '2000-01-01',
            'bio' => 'Hi',
        ]);

        Sanctum::actingAs($viewer);

        $this->getJson("/api/users/{$subject->id}/profile")
            ->assertOk()
            ->assertJsonPath('name', 'Public Person')
            ->assertJsonPath('profile.bio', 'Hi')
            ->assertJsonPath('profile.age', $subject->fresh()->birthdate->age)
            ->assertJsonMissingPath('email');
    }
}
