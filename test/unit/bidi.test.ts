import { describe, expect, it } from 'vitest'
import { isolate } from '../../src/copy/bidi'

describe('isolate', () => {
  it('keeps an English-first name in Hebrew order', () => {
    expect(isolate('Pasta ברוטב פטריות')).toBe('\u{2067}Pasta ברוטב פטריות\u{2069}')
  })
})
