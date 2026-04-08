<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MatchmakingTest extends TestCase
{
    use RefreshDatabase;

    private function fullInterests(float $base): array
    {
        return [
            'music' => min(1.0, $base + 0.1),
            'sports' => min(1.0, $base + 0.2),
            'travel' => min(1.0, $base + 0.05),
            'food' => $base,
            'books' => min(1.0, $base + 0.15),
            'gaming' => min(1.0, $base - 0.05),
            'art' => min(1.0, $base + 0.12),
            'fitness' => min(1.0, $base + 0.08),
        ];
    }

    public function test_suggestions_orders_by_cosine_similarity(): void
    {
        $me = User::factory()->create([
            'interest_vector' => $this->fullInterests(0.7),
        ]);

        $close = User::factory()->create([
            'interest_vector' => $this->fullInterests(0.68),
            'bio' => 'Hi there, I enjoy weekends.',
            'city' => 'Oslo',
        ]);

        $far = User::factory()->create([
            'interest_vector' => $this->fullInterests(0.1),
        ]);

        Sanctum::actingAs($me);

        $response = $this->getJson('/api/matches');

        $response->assertOk();
        $ids = collect($response->json('suggestions'))->pluck('user_id')->all();

        $this->assertSame([$close->id, $far->id], $ids);

        $first = $response->json('suggestions.0');
        $this->assertArrayHasKey('match_percent', $first);
        $this->assertArrayHasKey('preview', $first);
        $this->assertSame('Oslo', $first['preview']['city']);
        $this->assertArrayHasKey('shared_interests', $first);
        $this->assertLessThanOrEqual(3, count($first['shared_interests']));
    }

    public function test_empty_suggestions_when_seeker_has_no_vector(): void
    {
        $me = User::factory()->create(['interest_vector' => null]);
        User::factory()->create(['interest_vector' => $this->fullInterests(0.5)]);

        Sanctum::actingAs($me);

        $this->getJson('/api/matches')
            ->assertOk()
            ->assertJson(['suggestions' => []]);
    }
}
