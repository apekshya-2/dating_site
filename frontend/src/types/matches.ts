export type MatchPreview = {
  age: number | null
  city: string | null
  country: string | null
  avatar_url: string | null
  bio_excerpt: string | null
}

export type SharedInterest = {
  key: string
  you: number
  them: number
  overlap: number
}

export type MatchSuggestion = {
  user_id: number
  name: string
  similarity: number
  match_percent: number
  preview: MatchPreview
  shared_interests: SharedInterest[]
}
