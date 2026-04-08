<?php

namespace App\Support;

use InvalidArgumentException;

final class CosineSimilarity
{
    /**
     * Cosine similarity in [0, 1] for non-negative inputs; in general [-1, 1].
     * Returns 0 if either vector has zero magnitude (undefined angle).
     *
     * @param  list<float|int>  $a
     * @param  list<float|int>  $b
     */
    public static function between(array $a, array $b): float
    {
        $n = count($a);
        if ($n !== count($b)) {
            throw new InvalidArgumentException('Vectors must have the same length.');
        }
        if ($n === 0) {
            throw new InvalidArgumentException('Vectors must be non-empty.');
        }

        $dot = 0.0;
        $sumSqA = 0.0;
        $sumSqB = 0.0;

        for ($i = 0; $i < $n; $i++) {
            $va = (float) $a[$i];
            $vb = (float) $b[$i];
            $dot += $va * $vb;
            $sumSqA += $va * $va;
            $sumSqB += $vb * $vb;
        }

        if ($sumSqA == 0.0 || $sumSqB == 0.0) {
            return 0.0;
        }

        return $dot / (sqrt($sumSqA) * sqrt($sumSqB));
    }
}
