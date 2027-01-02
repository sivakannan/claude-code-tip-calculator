import { z } from 'zod'

const LIMITS = {
  bill: { min: 0, max: 100000 },
  tip: { min: 0, max: 100 },
  people: { min: 2, max: 50 },
} as const

const draftField = (format: RegExp, max: number) =>
  z
    .string()
    .regex(format)
    .refine((value) => (parseFloat(value) || 0) <= max)

const tipFormSchema = z.object({
  bill: draftField(/^\d*\.?\d{0,2}$/, LIMITS.bill.max),
  tip: draftField(/^\d*$/, LIMITS.tip.max),
  people: draftField(/^\d*$/, LIMITS.people.max),
})

export type TipFormValues = z.infer<typeof tipFormSchema>

/** Whether a field accepts a value while the user is typing. Values may be incomplete ('' or '1.'), so only the format and the maximum are checked. */
export function isValidDraft(name: keyof TipFormValues, value: string): boolean {
  return tipFormSchema.shape[name].safeParse(value).success
}

/** The value a field gets on blur: anything non-numeric becomes the minimum, the rest is clamped. */
export function normalizeValue(name: keyof TipFormValues, value: string): string {
  const { min, max } = LIMITS[name]
  const clamped = Math.min(Math.max(Number(value) || 0, min), max)
  return name === 'bill' ? clamped.toFixed(2) : String(clamped)
}
