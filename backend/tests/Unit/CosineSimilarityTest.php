<?php

namespace Tests\Unit;

use App\Support\CosineSimilarity;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;

class CosineSimilarityTest extends TestCase
{
    public function test_identical_unit_vectors(): void
    {
        $this->assertSame(1.0, CosineSimilarity::between([1, 0, 0], [1, 0, 0]));
    }

    public function test_orthogonal_vectors(): void
    {
        $this->assertSame(0.0, CosineSimilarity::between([1, 0], [0, 1]));
    }

    public function test_scaled_vectors_same_direction(): void
    {
        $s = CosineSimilarity::between([1, 2, 3], [2, 4, 6]);
        $this->assertEqualsWithDelta(1.0, $s, 1e-9);
    }

    public function test_zero_vector_returns_zero(): void
    {
        $this->assertSame(0.0, CosineSimilarity::between([0, 0], [1, 1]));
    }

    public function test_mismatched_length_throws(): void
    {
        $this->expectException(InvalidArgumentException::class);
        CosineSimilarity::between([1], [1, 1]);
    }
}
