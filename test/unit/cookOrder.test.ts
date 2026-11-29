import { describe, expect, it } from 'vitest'
import { cookNumber, reusableTodayCook } from '../../src/domain/cookOrder'
import { CREATED_AT, cook } from '../helpers/records'

const DISH_ID = 'shakshuka'

const TODAY = '2026-11-28'

describe('cookNumber', () => {
  it('counts cooks by date, oldest first', () => {
    const cooks = [
      cook({ id: 'november', dishId: DISH_ID, day: '2026-11-14' }),
      cook({ id: 'september', dishId: DISH_ID, day: '2026-09-12' }),
      cook({ id: 'october', dishId: DISH_ID, day: '2026-10-03' }),
    ]

    expect(cookNumber(cooks, 'september')).toBe(1)
    expect(cookNumber(cooks, 'october')).toBe(2)
    expect(cookNumber(cooks, 'november')).toBe(3)
  })

  it('orders two cooks on one day by when they were added', () => {
    const cooks = [
      cook({ id: 'dinner', dishId: DISH_ID, day: TODAY, createdAt: CREATED_AT + 2 }),
      cook({ id: 'lunch', dishId: DISH_ID, day: TODAY, createdAt: CREATED_AT + 1 }),
    ]

    expect(cookNumber(cooks, 'lunch')).toBe(1)
    expect(cookNumber(cooks, 'dinner')).toBe(2)
  })
})

describe('reusableTodayCook', () => {
  it("is the newest cook when it is today's and empty", () => {
    const cooks = [
      cook({ id: 'last-time', dishId: DISH_ID, day: '2026-11-14', verdict: 'tasty' }),
      cook({ id: 'just-tapped', dishId: DISH_ID, day: TODAY }),
    ]

    expect(reusableTodayCook(cooks, TODAY)?.id).toBe('just-tapped')
  })

  it('is missing once something is written on it', () => {
    const cooks = [cook({ id: 'started', dishId: DISH_ID, day: TODAY, method: 'בצל 25 דקות' })]

    expect(reusableTodayCook(cooks, TODAY)).toBeUndefined()
  })

  it('is missing when the newest cook is from another day', () => {
    const cooks = [cook({ id: 'yesterday', dishId: DISH_ID, day: '2026-11-27' })]

    expect(reusableTodayCook(cooks, TODAY)).toBeUndefined()
  })
})
