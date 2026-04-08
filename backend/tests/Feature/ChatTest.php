<?php

namespace Tests\Feature;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ChatTest extends TestCase
{
    use RefreshDatabase;

    public function test_start_conversation_and_send_message(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();

        Sanctum::actingAs($a);

        $this->postJson('/api/conversations', ['user_id' => $b->id])
            ->assertCreated()
            ->assertJsonPath('conversation.other_user.id', $b->id);

        $c = Conversation::first();
        $this->assertNotNull($c);

        $this->postJson("/api/conversations/{$c->id}/messages", [
            'body' => 'Hello there',
        ])
            ->assertCreated()
            ->assertJsonPath('message.body', 'Hello there')
            ->assertJsonPath('message.sender_id', $a->id);

        $this->getJson("/api/conversations/{$c->id}/messages")
            ->assertOk()
            ->assertJsonCount(1, 'messages');

        Sanctum::actingAs($b);

        $this->getJson('/api/conversations')
            ->assertOk()
            ->assertJsonCount(1, 'conversations');

        $this->getJson("/api/conversations/{$c->id}")
            ->assertOk()
            ->assertJsonPath('conversation.other_user.id', $a->id);

        $this->getJson("/api/conversations/{$c->id}/messages")
            ->assertOk()
            ->assertJsonPath('messages.0.body', 'Hello there');
    }

    public function test_non_participant_cannot_read_messages(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        $stranger = User::factory()->create();

        $c = Conversation::findOrCreateDirect($a, $b);
        Message::factory()->create([
            'conversation_id' => $c->id,
            'user_id' => $a->id,
            'body' => 'Secret',
        ]);

        Sanctum::actingAs($stranger);

        $this->getJson("/api/conversations/{$c->id}/messages")->assertForbidden();
    }
}
