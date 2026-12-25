import { z } from 'zod'

const LIMITS = {
  bill: { min: 0, max: 100000 },
  tip: { min: 0, max: 100 },
  people: { min: 2, max: 50 },
} as const

// Values may be incomplete while typing ('' or '1.'), so only the format and the maximum are checked.
const draft = (format: RegExp, max: number) =>
  z
    .string()
    .regex(format)
    .refine((v) => (parseFloat(v) || 0) <= max)

// Turns a draft into its final value: anything non-numeric becomes the minimum, the rest is clamped.
const clamped = ({ min, max }: { min: number; max: number }) =>
  z.coerce
    .number()
    .catch(min)
    .transform((n) => Math.min(Math.max(n, min), max))

/** What each field accepts while the user is typing. */
export const tipFormSchema = z.object({
  bill: draft(/^\d*\.?\d{0,2}$/, LIMITS.bill.max),
  tip: draft(/^\d*$/, LIMITS.tip.max),
  people: draft(/^\d*$/, LIMITS.people.max),
})

/** What each field is normalized to on blur. */
export const normalizedTipFormSchema = z.object({
  bill: clamped(LIMITS.bill).transform((n) => n.toFixed(2)),
  tip: clamped(LIMITS.tip).transform(String),
  people: clamped(LIMITS.people).transform(String),
})

export type TipFormValues = z.infer<typeof tipFormSchema>
