<?php

namespace App\Services;

use InvalidArgumentException;

final class InterestVectorNormalizer
{
    /**
     * @return list<float>
     */
    public function toOrderedVector(?array $interestVector): array
    {
        $keys = config('matchmaking.interest_keys', []);

        if ($interestVector === null || $interestVector === []) {
            throw new InvalidArgumentException('interest_vector is required.');
        }

        $out = [];
        foreach ($keys as $key) {
            if (! array_key_exists($key, $interestVector)) {
                throw new InvalidArgumentException("Missing interest key: {$key}");
            }
            $val = $interestVector[$key];
            if (! is_numeric($val)) {
                throw new InvalidArgumentException("Interest \"{$key}\" must be numeric.");
            }
            $f = (float) $val;
            if ($f < 0 || $f > 1) {
                throw new InvalidArgumentException("Interest \"{$key}\" must be between 0 and 1.");
            }
            $out[] = $f;
        }

        return $out;
    }

    /**
     * @param  array<string, mixed>|null  $stored
     * @return list<float>|null
     */
    public function storedToOrderedVector(?array $stored): ?array
    {
        if ($stored === null || $stored === []) {
            return null;
        }

        return $this->toOrderedVector($stored);
    }
}
