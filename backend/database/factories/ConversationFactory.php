<?php

namespace Database\Factories;

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Conversation>
 */
class ConversationFactory extends Factory
{
    protected $model = Conversation::class;

    public function definition(): array
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        [$one, $two] = Conversation::orderedPairIds($a->id, $b->id);

        return [
            'user_one_id' => $one,
            'user_two_id' => $two,
        ];
    }
}
