import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { AppShell } from '../components/layout/AppShell'
import api from '../lib/api'
import { getApiErrorMessage } from '../lib/apiErrors'
import type { UserProfile } from '../types/auth'

const GENDERS = [
  { value: '', label: '—' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_say', label: 'Prefer not to say' },
] as const

function defaultInterests(keys: string[]): Record<string, number> {
  const o: Record<string, number> = {}
  for (const k of keys) {
    o[k] = 0.5
  }
  return o
}

export function ProfilePage() {
  const { user, refreshUser } = useAuth()

  const keys = user?.interest_keys ?? []

  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [birthdate, setBirthdate] = useState('')
  const [gender, setGender] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [interests, setInterests] = useState<Record<string, number>>({})

  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!user) {
      return
    }
    const p: UserProfile = user.profile ?? {
      bio: null,
      birthdate: null,
      age: null,
      gender: null,
      city: null,
      country: null,
      avatar_url: null,
      interests: null,
    }
    setName(user.name)
    setBio(p.bio ?? '')
    setBirthdate(p.birthdate ?? '')
    setGender(p.gender ?? '')
    setCity(p.city ?? '')
    setCountry(p.country ?? '')
    setAvatarUrl(p.avatar_url ?? '')
    const ik = user.interest_keys ?? []
    const base = p.interests ?? {}
    const next: Record<string, number> = {}
    for (const k of ik) {
      next[k] = typeof base[k] === 'number' ? base[k] : 0.5
    }
    setInterests(Object.keys(next).length > 0 ? next : defaultInterests(ik))
  }, [user])

  const interestList = useMemo(() => Object.keys(interests), [interests])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    setSubmitting(true)
    try {
      await api.put('/profile', {
        name,
        bio: bio || null,
        birthdate: birthdate || null,
        gender: gender || null,
        city: city || null,
        country: country || null,
        avatar_url: avatarUrl || null,
      })
      if (keys.length > 0) {
        await api.put('/profile/interests', { interests })
      }
      await refreshUser()
      setSaved(true)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save profile.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (!user) {
    return null
  }

  const displayAvatar = avatarUrl || user.profile?.avatar_url

  return (
    <AppShell>
      <header className="pt-2 text-center">
        <h1 className="bg-gradient-to-r from-rose-200 to-amber-100 bg-clip-text text-3xl font-bold text-transparent">
          Your profile
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          How you appear to others on Luma
        </p>
      </header>

      <div className="mt-8 flex flex-col items-center">
        <div className="relative">
          <div className="h-36 w-36 overflow-hidden rounded-full ring-4 ring-rose-500/30 ring-offset-4 ring-offset-slate-950">
            {displayAvatar ? (
  <img
    src={
      displayAvatar.startsWith("http")
        ? displayAvatar
        : `http://127.0.0.1:8000/storage/${displayAvatar}`
    }
    alt="profile"
    className="h-full w-full object-cover"
  />
) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-600/50 to-violet-800/50 text-4xl font-semibold text-white">
                {name.slice(0, 1) || '?'}
              </div>
            )}
          </div>
          {user.profile?.age != null ? (
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-3 py-0.5 text-xs font-medium text-rose-200 ring-1 ring-white/10">
              {user.profile.age} yrs
            </span>
          ) : null}
        </div>
        {bio ? (
          <p className="mt-6 max-w-sm text-center text-sm leading-relaxed text-slate-300">
            {bio}
          </p>
        ) : (
          <p className="mt-6 text-center text-sm text-slate-500">
            Add a bio below — it helps you stand out.
          </p>
        )}
      </div>

      <form
        className="mt-10 space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
        onSubmit={(e) => void handleSubmit(e)}
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Display name
          </label>
          <input
            className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-rose-500/40 focus:ring-2 focus:ring-rose-500/20"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Bio
          </label>
          <textarea
            className="min-h-[120px] w-full resize-y rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-rose-500/40 focus:ring-2 focus:ring-rose-500/20"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={2000}
            placeholder="A few lines about you…"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Birth date
          </label>
          <input
            className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-rose-500/40 focus:ring-2 focus:ring-rose-500/20"
            type="date"
            value={birthdate}
            onChange={(e) => setBirthdate(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Gender
          </label>
          <select
            className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-rose-500/40 focus:ring-2 focus:ring-rose-500/20"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            {GENDERS.map((g) => (
              <option key={g.value || 'empty'} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              City
            </label>
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-rose-500/40 focus:ring-2 focus:ring-rose-500/20"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              autoComplete="address-level2"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Country
            </label>
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-rose-500/40 focus:ring-2 focus:ring-rose-500/20"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              autoComplete="country-name"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Profile photo URL
          </label>
          <input
            className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-rose-500/40 focus:ring-2 focus:ring-rose-500/20"
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://…"
          />
        </div>

        {interestList.length > 0 ? (
          <fieldset className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
            <legend className="px-1 text-sm font-medium text-slate-300">
              Interests (powers your matches)
            </legend>
            <p className="mb-4 text-xs text-slate-500">
              Slide from 0–1 — we use these for Discover suggestions.
            </p>
            <div className="space-y-4">
              {interestList.map((key) => (
                <label key={key} className="block text-xs capitalize text-slate-400">
                  {key}
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={interests[key] ?? 0.5}
                    onChange={(e) =>
                      setInterests((prev) => ({
                        ...prev,
                        [key]: Number.parseFloat(e.target.value),
                      }))
                    }
                    className="mt-1 w-full accent-rose-500"
                  />
                  <span className="text-slate-500">
                    {(interests[key] ?? 0.5).toFixed(2)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        {error ? (
          <p className="rounded-xl bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
            {error}
          </p>
        ) : null}
        {saved ? (
          <p className="text-center text-sm font-medium text-emerald-400">
            Profile saved.
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110 disabled:opacity-60"
        >
          {submitting ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </AppShell>
  )
}
