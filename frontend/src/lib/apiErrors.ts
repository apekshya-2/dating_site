import axios from 'axios'

/** First validation or message string from a typical Laravel JSON error response. */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (!axios.isAxiosError(err) || !err.response?.data) {
    return fallback
  }
  const data = err.response.data as {
    message?: string
    errors?: Record<string, string[] | string>
  }
  if (data.errors) {
    const values = Object.values(data.errors).flatMap((v) =>
      Array.isArray(v) ? v : [v],
    )
    if (values.length > 0 && values[0]) {
      return String(values[0])
    }
  }
  if (typeof data.message === 'string' && data.message.length > 0) {
    return data.message
  }
  return fallback
}
