<?php

namespace App\Services;

use App\Models\User;
use App\Support\CosineSimilarity;
use Illuminate\Support\Collection;

final class MatchmakingService
{
    public function __construct(
        private InterestVectorNormalizer $normalizer,
    ) {}

    /**
     * Rank other users by cosine similarity of interest vectors (higher is better).
     *
     * @return Collection<int, array{user: User, similarity: float, shared_interests: list<array{key: string, you: float, them: float, overlap: float}>}>
     */
    public function rankedMatches(User $forUser, int $limit = 20): Collection
    {
        $selfVec = $this->normalizer->storedToOrderedVector($forUser->interest_vector);
        if ($selfVec === null) {
            return collect();
        }

        $candidates = User::query()
            ->where('id', '!=', $forUser->id)
            ->whereNotNull('interest_vector')
            ->get();

        $scored = $candidates->map(function (User $candidate) use ($forUser, $selfVec) {
            $other = $this->normalizer->storedToOrderedVector($candidate->interest_vector);
            if ($other === null) {
                return null;
            }

            $similarity = CosineSimilarity::between($selfVec, $other);

            return [
                'user' => $candidate,
                'similarity' => $similarity,
                'shared_interests' => $this->topSharedInterests(
                    $forUser->interest_vector ?? [],
                    $candidate->interest_vector ?? [],
                ),
            ];
        })->filter()->sortByDesc('similarity')->values();

        return $scored->take($limit);
    }

    /**
     * Top interest dimensions by overlap (min of your vs their score).
     *
     * @param  array<string, mixed>  $a
     * @param  array<string, mixed>  $b
     * @return list<array{key: string, you: float, them: float, overlap: float}>
     */
    public function topSharedInterests(array $a, array $b, int $limit = 3): array
    {
        $keys = config('matchmaking.interest_keys', []);
        $rows = [];
        foreach ($keys as $key) {
            if (! array_key_exists($key, $a) || ! array_key_exists($key, $b)) {
                continue;
            }
            $va = (float) $a[$key];
            $vb = (float) $b[$key];
            $rows[] = [
                'key' => $key,
                'you' => round($va, 2),
                'them' => round($vb, 2),
                'overlap' => round(min($va, $vb), 2),
            ];
        }

        usort($rows, fn (array $x, array $y) => $y['overlap'] <=> $x['overlap']);

        return array_slice($rows, 0, $limit);
    }
}
