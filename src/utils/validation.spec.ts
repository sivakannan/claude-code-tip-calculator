import { describe, it, expect } from 'vitest'
import { normalizedTipFormSchema, tipFormSchema } from './validation'

describe('tipFormSchema – bill', () => {
  it('accepts empty string', () =>
    expect(tipFormSchema.shape.bill.safeParse('').success).toBe(true))
  it('accepts integers', () => expect(tipFormSchema.shape.bill.safeParse('100').success).toBe(true))
  it('accepts partial decimal "."', () =>
    expect(tipFormSchema.shape.bill.safeParse('.').success).toBe(true))
  it('accepts partial decimal "1."', () =>
    expect(tipFormSchema.shape.bill.safeParse('1.').success).toBe(true))
  it('accepts 1 decimal place', () =>
    expect(tipFormSchema.shape.bill.safeParse('1.5').success).toBe(true))
  it('accepts 2 decimal places', () =>
    expect(tipFormSchema.shape.bill.safeParse('1.50').success).toBe(true))
  it('accepts max value 100000', () =>
    expect(tipFormSchema.shape.bill.safeParse('100000').success).toBe(true))
  it('rejects 3 decimal places', () =>
    expect(tipFormSchema.shape.bill.safeParse('1.555').success).toBe(false))
  it('rejects above 100000', () =>
    expect(tipFormSchema.shape.bill.safeParse('100001').success).toBe(false))
  it('rejects letters', () => expect(tipFormSchema.shape.bill.safeParse('abc').success).toBe(false))
  it('rejects negative sign', () =>
    expect(tipFormSchema.shape.bill.safeParse('-1').success).toBe(false))
  it('rejects multiple dots', () =>
    expect(tipFormSchema.shape.bill.safeParse('1.2.3').success).toBe(false))
})

describe('normalizedTipFormSchema – bill', () => {
  it('formats integer to 2 decimals', () =>
    expect(normalizedTipFormSchema.shape.bill.parse('50')).toBe('50.00'))
  it('formats zero', () => expect(normalizedTipFormSchema.shape.bill.parse('0')).toBe('0.00'))
  it('empty string becomes "0.00"', () =>
    expect(normalizedTipFormSchema.shape.bill.parse('')).toBe('0.00'))
  it('non-numeric becomes "0.00"', () =>
    expect(normalizedTipFormSchema.shape.bill.parse('abc')).toBe('0.00'))
  it('partial decimal "." becomes "0.00"', () =>
    expect(normalizedTipFormSchema.shape.bill.parse('.')).toBe('0.00'))
  it('completes partial decimal "1."', () =>
    expect(normalizedTipFormSchema.shape.bill.parse('1.')).toBe('1.00'))
  it('clamps to max 100000', () =>
    expect(normalizedTipFormSchema.shape.bill.parse('200000')).toBe('100000.00'))
  it('clamps negative to 0', () =>
    expect(normalizedTipFormSchema.shape.bill.parse('-5')).toBe('0.00'))
  it('preserves max value', () =>
    expect(normalizedTipFormSchema.shape.bill.parse('100000')).toBe('100000.00'))
})

describe('tipFormSchema – tip', () => {
  it('accepts empty string', () => expect(tipFormSchema.shape.tip.safeParse('').success).toBe(true))
  it('accepts zero', () => expect(tipFormSchema.shape.tip.safeParse('0').success).toBe(true))
  it('accepts 100', () => expect(tipFormSchema.shape.tip.safeParse('100').success).toBe(true))
  it('accepts mid-range', () => expect(tipFormSchema.shape.tip.safeParse('15').success).toBe(true))
  it('rejects above 100', () =>
    expect(tipFormSchema.shape.tip.safeParse('101').success).toBe(false))
  it('rejects decimals', () => expect(tipFormSchema.shape.tip.safeParse('1.5').success).toBe(false))
  it('rejects letters', () => expect(tipFormSchema.shape.tip.safeParse('abc').success).toBe(false))
})

describe('normalizedTipFormSchema – tip', () => {
  it('returns value as string', () =>
    expect(normalizedTipFormSchema.shape.tip.parse('15')).toBe('15'))
  it('empty string becomes "0"', () =>
    expect(normalizedTipFormSchema.shape.tip.parse('')).toBe('0'))
  it('non-numeric becomes "0"', () =>
    expect(normalizedTipFormSchema.shape.tip.parse('abc')).toBe('0'))
  it('clamps to max 100', () => expect(normalizedTipFormSchema.shape.tip.parse('150')).toBe('100'))
  it('clamps negative to 0', () => expect(normalizedTipFormSchema.shape.tip.parse('-5')).toBe('0'))
})

describe('tipFormSchema – people', () => {
  it('accepts empty string', () =>
    expect(tipFormSchema.shape.people.safeParse('').success).toBe(true))
  it('accepts valid count', () =>
    expect(tipFormSchema.shape.people.safeParse('2').success).toBe(true))
  it('accepts max 50', () => expect(tipFormSchema.shape.people.safeParse('50').success).toBe(true))
  it('rejects above 50', () =>
    expect(tipFormSchema.shape.people.safeParse('51').success).toBe(false))
  it('rejects decimals', () =>
    expect(tipFormSchema.shape.people.safeParse('1.5').success).toBe(false))
  it('rejects letters', () =>
    expect(tipFormSchema.shape.people.safeParse('abc').success).toBe(false))
})

describe('normalizedTipFormSchema – people', () => {
  it('returns value as string', () =>
    expect(normalizedTipFormSchema.shape.people.parse('5')).toBe('5'))
  it('empty string becomes "2"', () =>
    expect(normalizedTipFormSchema.shape.people.parse('')).toBe('2'))
  it('non-numeric becomes "2"', () =>
    expect(normalizedTipFormSchema.shape.people.parse('abc')).toBe('2'))
  it('"1" clamps to minimum "2"', () =>
    expect(normalizedTipFormSchema.shape.people.parse('1')).toBe('2'))
  it('clamps to max 50', () => expect(normalizedTipFormSchema.shape.people.parse('51')).toBe('50'))
})
