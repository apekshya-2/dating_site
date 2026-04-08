export type UserProfile = {
  bio: string | null
  birthdate: string | null
  age: number | null
  gender: string | null
  city: string | null
  country: string | null
  avatar_url: string | null
  interests: Record<string, number> | null
}

export type User = {
  id: number
  name: string
  email: string
  email_verified_at?: string | null
  created_at?: string
  updated_at?: string
  profile?: UserProfile
  /** Present on GET /api/user and login/register responses. */
  interest_keys?: string[]
}
