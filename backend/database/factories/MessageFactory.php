<?php

namespace Database\Factories;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Message>
 */
class MessageFactory extends Factory
{
    protected $model = Message::class;

    public function definition(): array
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        $conversation = Conversation::findOrCreateDirect($a, $b);

        return [
            'conversation_id' => $conversation->id,
            'user_id' => fake()->randomElement([$a->id, $b->id]),
            'body' => fake()->sentence(),
        ];
    }
}
