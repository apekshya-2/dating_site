<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\MatchmakingService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class MatchmakingController extends Controller
{
    public function __construct(
        private MatchmakingService $matchmaking,
    ) {}

    public function index(Request $request)
    {
        $limit = min(max((int) $request->query('limit', 20), 1), 50);

        $rows = $this->matchmaking->rankedMatches($request->user(), $limit);

        return response()->json([
            'suggestions' => $rows->map(fn (array $row) => $this->suggestionPayload($row))->values()->all(),
        ]);
    }

    /**
     * @param  array{user: User, similarity: float, shared_interests: list<array<string, mixed>>}  $row
     * @return array<string, mixed>
     */
    private function suggestionPayload(array $row): array
    {
        /** @var User $user */
        $user = $row['user'];
        $similarity = $row['similarity'];
        $shared = $row['shared_interests'];

        $bio = $user->bio;
        $excerpt = $bio ? Str::limit(strip_tags($bio), 140) : null;

        return [
            'user_id' => $user->id,
            'name' => $user->name,
            'similarity' => round($similarity, 6),
            'match_percent' => (int) round(max(0, min(1, $similarity)) * 100),
            'preview' => [
                'age' => $user->birthdate?->age,
                'city' => $user->city,
                'country' => $user->country,
                'avatar_url' => $user->avatar_url,
                'bio_excerpt' => $excerpt,
            ],
            'shared_interests' => $shared,
        ];
    }
}
