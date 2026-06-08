type ApiErrorValue = string | string[] | Record<string, string[]>

export function parseApiErrors(data: unknown): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!data || typeof data !== 'object') {
    errors.detail = 'Something went wrong. Please try again.'
    return errors
  }

  const payload = data as Record<string, ApiErrorValue>

  for (const [key, value] of Object.entries(payload)) {
    if (Array.isArray(value)) {
      errors[key] = value.join(' ')
    } else if (typeof value === 'string') {
      errors[key] = value
    } else if (value && typeof value === 'object') {
      const nested = Object.values(value).flat()
      if (nested.length) errors[key] = nested.join(' ')
    }
  }

  if (payload.non_field_errors && !errors.detail) {
    errors.detail = Array.isArray(payload.non_field_errors)
      ? payload.non_field_errors.join(' ')
      : String(payload.non_field_errors)
  }

  return errors
}
