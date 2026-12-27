const LIMITS = {
  bill: { min: 0, max: 100000 },
  tip: { min: 0, max: 100 },
  people: { min: 2, max: 50 },
} as const

const FORMATS = {
  bill: /^\d*\.?\d{0,2}$/,
  tip: /^\d*$/,
  people: /^\d*$/,
} as const

export interface TipFormValues {
  bill: string
  tip: string
  people: string
}

/** Whether a field accepts a value while the user is typing. Values may be incomplete ('' or '1.'), so only the format and the maximum are checked. */
export function isValidDraft(name: keyof TipFormValues, value: string): boolean {
  return FORMATS[name].test(value) && (parseFloat(value) || 0) <= LIMITS[name].max
}

/** The value a field gets on blur: anything non-numeric becomes the minimum, the rest is clamped. */
export function normalizeValue(name: keyof TipFormValues, value: string): string {
  const { min, max } = LIMITS[name]
  const clamped = Math.min(Math.max(Number(value) || 0, min), max)
  return name === 'bill' ? clamped.toFixed(2) : String(clamped)
}
