import { describe, it, expect } from 'vitest'
import { isValidDraft, normalizeValue } from './validation'

describe('isValidDraft – bill', () => {
  it('accepts empty string', () => expect(isValidDraft('bill', '')).toBe(true))
  it('accepts integers', () => expect(isValidDraft('bill', '100')).toBe(true))
  it('accepts partial decimal "."', () => expect(isValidDraft('bill', '.')).toBe(true))
  it('accepts partial decimal "1."', () => expect(isValidDraft('bill', '1.')).toBe(true))
  it('accepts 1 decimal place', () => expect(isValidDraft('bill', '1.5')).toBe(true))
  it('accepts 2 decimal places', () => expect(isValidDraft('bill', '1.50')).toBe(true))
  it('accepts max value 100000', () => expect(isValidDraft('bill', '100000')).toBe(true))
  it('rejects 3 decimal places', () => expect(isValidDraft('bill', '1.555')).toBe(false))
  it('rejects above 100000', () => expect(isValidDraft('bill', '100001')).toBe(false))
  it('rejects letters', () => expect(isValidDraft('bill', 'abc')).toBe(false))
  it('rejects negative sign', () => expect(isValidDraft('bill', '-1')).toBe(false))
  it('rejects multiple dots', () => expect(isValidDraft('bill', '1.2.3')).toBe(false))
})

describe('normalizeValue – bill', () => {
  it('formats integer to 2 decimals', () => expect(normalizeValue('bill', '50')).toBe('50.00'))
  it('formats zero', () => expect(normalizeValue('bill', '0')).toBe('0.00'))
  it('empty string becomes "0.00"', () => expect(normalizeValue('bill', '')).toBe('0.00'))
  it('non-numeric becomes "0.00"', () => expect(normalizeValue('bill', 'abc')).toBe('0.00'))
  it('partial decimal "." becomes "0.00"', () => expect(normalizeValue('bill', '.')).toBe('0.00'))
  it('completes partial decimal "1."', () => expect(normalizeValue('bill', '1.')).toBe('1.00'))
  it('clamps to max 100000', () => expect(normalizeValue('bill', '200000')).toBe('100000.00'))
  it('clamps negative to 0', () => expect(normalizeValue('bill', '-5')).toBe('0.00'))
  it('preserves max value', () => expect(normalizeValue('bill', '100000')).toBe('100000.00'))
})

describe('isValidDraft – tip', () => {
  it('accepts empty string', () => expect(isValidDraft('tip', '')).toBe(true))
  it('accepts zero', () => expect(isValidDraft('tip', '0')).toBe(true))
  it('accepts 100', () => expect(isValidDraft('tip', '100')).toBe(true))
  it('accepts mid-range', () => expect(isValidDraft('tip', '15')).toBe(true))
  it('rejects above 100', () => expect(isValidDraft('tip', '101')).toBe(false))
  it('rejects decimals', () => expect(isValidDraft('tip', '1.5')).toBe(false))
  it('rejects letters', () => expect(isValidDraft('tip', 'abc')).toBe(false))
})

describe('normalizeValue – tip', () => {
  it('returns value as string', () => expect(normalizeValue('tip', '15')).toBe('15'))
  it('empty string becomes "0"', () => expect(normalizeValue('tip', '')).toBe('0'))
  it('non-numeric becomes "0"', () => expect(normalizeValue('tip', 'abc')).toBe('0'))
  it('clamps to max 100', () => expect(normalizeValue('tip', '150')).toBe('100'))
  it('clamps negative to 0', () => expect(normalizeValue('tip', '-5')).toBe('0'))
})

describe('isValidDraft – people', () => {
  it('accepts empty string', () => expect(isValidDraft('people', '')).toBe(true))
  it('accepts valid count', () => expect(isValidDraft('people', '2')).toBe(true))
  it('accepts max 50', () => expect(isValidDraft('people', '50')).toBe(true))
  it('rejects above 50', () => expect(isValidDraft('people', '51')).toBe(false))
  it('rejects decimals', () => expect(isValidDraft('people', '1.5')).toBe(false))
  it('rejects letters', () => expect(isValidDraft('people', 'abc')).toBe(false))
})

describe('normalizeValue – people', () => {
  it('returns value as string', () => expect(normalizeValue('people', '5')).toBe('5'))
  it('empty string becomes "2"', () => expect(normalizeValue('people', '')).toBe('2'))
  it('non-numeric becomes "2"', () => expect(normalizeValue('people', 'abc')).toBe('2'))
  it('"1" clamps to minimum "2"', () => expect(normalizeValue('people', '1')).toBe('2'))
  it('clamps to max 50', () => expect(normalizeValue('people', '51')).toBe('50'))
})
