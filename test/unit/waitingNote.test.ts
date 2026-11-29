import { describe, expect, it } from 'vitest'
import { noteBefore, waitingNote } from '../../src/domain/waitingNote'
import { cook } from '../helpers/records'

const DISH_ID = 'majadra'

describe('waitingNote', () => {
  it('is the next-time note of the newest cook', () => {
    const cooks = [
      cook({ id: 'first', dishId: DISH_ID, day: '2026-10-03', verdict: 'weak', nextTime: 'לבשל את העדשים לבד' }),
      cook({ id: 'second', dishId: DISH_ID, day: '2026-11-14', verdict: 'tasty', nextTime: 'פחות כמון' }),
    ]

    expect(waitingNote(cooks)).toEqual({ text: 'פחות כמון', cookId: 'second' })
  })

  it('stays in view while the newest cook is still in progress', () => {
    const cooks = [
      cook({ id: 'last-time', dishId: DISH_ID, day: '2026-11-14', verdict: 'tasty', nextTime: 'פחות כמון' }),
      cook({ id: 'today', dishId: DISH_ID, day: '2026-11-28', method: 'חצי כפית כמון' }),
    ]

    expect(waitingNote(cooks)).toEqual({ text: 'פחות כמון', cookId: 'last-time' })
  })

  it('is gone once a newer cook has a verdict and no note', () => {
    const cooks = [
      cook({ id: 'last-time', dishId: DISH_ID, day: '2026-11-14', verdict: 'tasty', nextTime: 'פחות כמון' }),
      cook({ id: 'today', dishId: DISH_ID, day: '2026-11-28', verdict: 'perfect' }),
    ]

    expect(waitingNote(cooks)).toBeUndefined()
  })

  it('follows date order, not the order the cooks were added', () => {
    const cooks = [
      cook({ id: 'newer', dishId: DISH_ID, day: '2026-11-14', verdict: 'tasty', nextTime: 'פחות כמון' }),
      cook({ id: 'older', dishId: DISH_ID, day: '2026-09-12', verdict: 'fine', nextTime: 'אורז מלא' }),
    ]

    expect(waitingNote(cooks)?.text).toBe('פחות כמון')
  })

  it('is missing for a dish with no cooks', () => {
    expect(waitingNote([])).toBeUndefined()
  })
})

describe('noteBefore', () => {
  const cooks = [
    cook({ id: 'first', dishId: DISH_ID, day: '2026-10-03', verdict: 'weak', nextTime: 'לבשל את העדשים לבד' }),
    cook({ id: 'second', dishId: DISH_ID, day: '2026-10-28', verdict: 'fine' }),
    cook({ id: 'third', dishId: DISH_ID, day: '2026-11-14', verdict: 'tasty', nextTime: 'פחות כמון' }),
  ]

  it('is missing on the first cook of a dish', () => {
    expect(noteBefore(cooks, 'first')).toBeUndefined()
  })

  it('is missing after an earlier cook was judged without a note', () => {
    expect(noteBefore(cooks, 'third')).toBeUndefined()
  })

  it('is the note before an earlier cook that is still in progress', () => {
    const withCookInProgress = [
      cook({ id: 'first', dishId: DISH_ID, day: '2026-10-03', verdict: 'weak', nextTime: 'לבשל את העדשים לבד' }),
      cook({ id: 'second', dishId: DISH_ID, day: '2026-10-28', method: 'עדשים בסיר נפרד' }),
      cook({ id: 'third', dishId: DISH_ID, day: '2026-11-14' }),
    ]

    expect(noteBefore(withCookInProgress, 'third')).toEqual({ text: 'לבשל את העדשים לבד', cookId: 'first' })
  })

  it('is the note of the cook just before', () => {
    expect(noteBefore(cooks, 'second')).toEqual({ text: 'לבשל את העדשים לבד', cookId: 'first' })
  })
})
