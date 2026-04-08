export type ChatUser = {
  id: number
  name: string
}

export type ConversationSummary = {
  id: number
  other_user: ChatUser
  last_message: {
    body: string
    sender_id: number
    created_at: string
  } | null
  updated_at: string
}

export type ChatMessage = {
  id: number
  body: string
  sender_id: number
  sender_name: string
  created_at: string
}
