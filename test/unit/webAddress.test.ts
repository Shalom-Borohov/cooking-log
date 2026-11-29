import { describe, expect, it } from 'vitest'
import { webAddressOf } from '../../src/domain/webAddress'

describe('webAddressOf', () => {
  it('finds a web address written alone or inside a few words', () => {
    expect(webAddressOf('https://example.com/majadra')).toBe('https://example.com/majadra')
    expect(webAddressOf('מהבלוג של אמא https://example.com/r?id=4 עם שינויים')).toBe('https://example.com/r?id=4')
  })

  it('adds https to an address written without it', () => {
    expect(webAddressOf('www.example.com/shakshuka')).toBe('https://www.example.com/shakshuka')
  })

  it('leaves out punctuation written right after the address', () => {
    expect(webAddressOf('(https://example.com/recipe)')).toBe('https://example.com/recipe')
    expect(webAddressOf('מכאן: https://example.com/recipe, עם פחות מלח.')).toBe('https://example.com/recipe')
    expect(webAddressOf('ראו https://example.com/recipe.')).toBe('https://example.com/recipe')
    expect(webAddressOf('https://example.com/recipe!?;:')).toBe('https://example.com/recipe')
    expect(webAddressOf('"https://example.com/recipe"')).toBe('https://example.com/recipe')
    expect(webAddressOf('״https://example.com/recipe״')).toBe('https://example.com/recipe')
    expect(webAddressOf('https://example.com/recipe׃')).toBe('https://example.com/recipe')
    expect(webAddressOf('“https://example.com/recipe”')).toBe('https://example.com/recipe')
  })

  it('keeps a closing bracket that belongs to the address', () => {
    expect(webAddressOf('https://he.wikipedia.org/wiki/Shakshuka_(dish)')).toBe(
      'https://he.wikipedia.org/wiki/Shakshuka_(dish)',
    )
    expect(webAddressOf('(https://he.wikipedia.org/wiki/Shakshuka_(dish))')).toBe(
      'https://he.wikipedia.org/wiki/Shakshuka_(dish)',
    )
  })

  it('finds nothing in plain words', () => {
    expect(webAddressOf('הספר של סבתא, עמוד 42')).toBeUndefined()
    expect(webAddressOf(undefined)).toBeUndefined()
  })
})
