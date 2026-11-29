import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useStartCook } from '../../src/components/useStartCook'
import { db } from '../../src/data/db'
import { createDish } from '../../src/data/dishesRepo'
import { resetDb } from '../helpers/db'

const BEFORE_MIDNIGHT = new Date(2026, 10, 28, 23, 59).getTime()

const AFTER_MIDNIGHT = new Date(2026, 10, 29, 0, 1).getTime()

describe('starting a cook', () => {
  beforeEach(async () => {
    await resetDb()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(BEFORE_MIDNIGHT)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('dates the cook by the day of the tap, even after midnight passed with the screen open', async () => {
    const dishId = await createDish("מג'דרה", BEFORE_MIDNIGHT)
    const { result } = renderHook(() => useStartCook(vi.fn()))

    vi.setSystemTime(AFTER_MIDNIGHT)
    await act(() => result.current(async () => dishId))

    const cooks = await db.cooks.where({ dishId }).toArray()

    expect(cooks.map(({ day }) => day)).toEqual(['2026-11-29'])
  })
})
