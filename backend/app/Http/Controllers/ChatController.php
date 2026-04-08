<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class ChatController extends Controller
{
    public function conversations(Request $request)
    {
        $user = $request->user();

        $rows = Conversation::query()
            ->where(function ($q) use ($user) {
                $q->where('user_one_id', $user->id)
                    ->orWhere('user_two_id', $user->id);
            })
            ->with([
                'userOne:id,name',
                'userTwo:id,name',
                'latestMessage',
            ])
            ->withMax('messages', 'created_at')
            ->orderByRaw('COALESCE(messages_max_created_at, conversations.updated_at) DESC')
            ->orderByDesc('id')
            ->get();

        $payload = $rows->map(function (Conversation $c) use ($user) {
            $other = $c->otherParticipant($user);
            $last = $c->latestMessage;

            return [
                'id' => $c->id,
                'other_user' => [
                    'id' => $other->id,
                    'name' => $other->name,
                ],
                'last_message' => $last ? [
                    'body' => $last->body,
                    'sender_id' => $last->user_id,
                    'created_at' => $last->created_at->toIso8601String(),
                ] : null,
                'updated_at' => $c->updated_at->toIso8601String(),
            ];
        });

        return response()->json(['conversations' => $payload->values()->all()]);
    }

    public function show(Request $request, Conversation $conversation)
    {
        $this->assertParticipant($request, $conversation);

        $other = $conversation->otherParticipant($request->user());

        return response()->json([
            'conversation' => [
                'id' => $conversation->id,
                'other_user' => [
                    'id' => $other->id,
                    'name' => $other->name,
                ],
            ],
        ]);
    }

    public function start(Request $request)
    {
        $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id', 'not_in:'.$request->user()->id],
        ]);

        $other = User::findOrFail($request->integer('user_id'));
        $conversation = Conversation::findOrCreateDirect($request->user(), $other);
        $conversation->load(['userOne:id,name', 'userTwo:id,name']);

        $otherUser = $conversation->otherParticipant($request->user());

        return response()->json([
            'conversation' => [
                'id' => $conversation->id,
                'other_user' => [
                    'id' => $otherUser->id,
                    'name' => $otherUser->name,
                ],
            ],
        ], $conversation->wasRecentlyCreated ? 201 : 200);
    }

    public function messages(Request $request, Conversation $conversation)
    {
        $this->assertParticipant($request, $conversation);

        $perPage = min(max((int) $request->query('per_page', 50), 1), 100);
        $beforeId = $request->query('before_id');

        $q = $conversation->messages()->with('user:id,name');

        if ($beforeId !== null && is_numeric($beforeId)) {
            $q->where('id', '<', (int) $beforeId);
        }

        $batch = $q->orderByDesc('id')->limit($perPage)->get();
        $chronological = $batch->reverse()->values();

        $nextBeforeId = null;
        if ($batch->count() === $perPage) {
            $oldest = $batch->last();
            if ($oldest && $conversation->messages()->where('id', '<', $oldest->id)->exists()) {
                $nextBeforeId = $oldest->id;
            }
        }

        return response()->json([
            'messages' => $chronological->map(fn (Message $m) => [
                'id' => $m->id,
                'body' => $m->body,
                'sender_id' => $m->user_id,
                'sender_name' => $m->user->name,
                'created_at' => $m->created_at->toIso8601String(),
            ])->values()->all(),
            'next_before_id' => $nextBeforeId,
        ]);
    }

    public function send(Request $request, Conversation $conversation)
    {
        $this->assertParticipant($request, $conversation);

        $data = $request->validate([
            'body' => ['required', 'string', 'max:5000'],
        ]);

        $message = $conversation->messages()->create([
            'user_id' => $request->user()->id,
            'body' => $data['body'],
        ]);

        $conversation->touch();

        $message->load('user:id,name');

        return response()->json([
            'message' => [
                'id' => $message->id,
                'body' => $message->body,
                'sender_id' => $message->user_id,
                'sender_name' => $message->user->name,
                'created_at' => $message->created_at->toIso8601String(),
            ],
        ], 201);
    }

    private function assertParticipant(Request $request, Conversation $conversation): void
    {
        if (! $conversation->involves($request->user())) {
            throw new AccessDeniedHttpException('Not a participant in this conversation.');
        }
    }
}
