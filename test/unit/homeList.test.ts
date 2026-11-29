import { describe, expect, it } from 'vitest'
import { homeDishes, summarizeDishes, waitingCount } from '../../src/domain/homeList'
import { CREATED_AT, cook, dish } from '../helpers/records'

const records = {
  dishes: [
    dish({ id: 'majadra', name: "מג'דרה" }),
    dish({ id: 'shakshuka', name: 'שקשוקה' }),
    dish({ id: 'pasta', name: 'Pasta ברוטב פטריות' }),
    dish({ id: 'new-dish', name: 'חריימה', createdAt: CREATED_AT }),
  ],
  cooks: [
    cook({ id: 'majadra-1', dishId: 'majadra', day: '2026-10-28', verdict: 'fine' }),
    cook({ id: 'majadra-2', dishId: 'majadra', day: '2026-11-14', verdict: 'tasty', nextTime: 'פחות כמון' }),
    cook({ id: 'majadra-3', dishId: 'majadra', day: '2026-11-28' }),
    cook({ id: 'shakshuka-1', dishId: 'shakshuka', day: '2026-11-21', verdict: 'perfect' }),
    cook({ id: 'pasta-1', dishId: 'pasta', day: '2026-09-30', verdict: 'perfect' }),
    cook({ id: 'pasta-2', dishId: 'pasta', day: '2026-10-02' }),
  ],
}

const namesOf = (query: string) => homeDishes(summarizeDishes(records), query).map(({ dish: { name } }) => name)

describe('summarizeDishes', () => {
  const summaryOf = (dishId: string) => summarizeDishes(records).find(({ dish: { id } }) => id === dishId)

  it('counts the cooks and keeps the last day, the waiting note and the newest verdict', () => {
    expect(summaryOf('majadra')).toMatchObject({
      cookCount: 3,
      lastDay: '2026-11-28',
      lastVerdict: 'tasty',
      waiting: { text: 'פחות כמון', cookId: 'majadra-2' },
    })
  })

  it('takes the verdict of the newest cook that has one', () => {
    expect(summaryOf('pasta')?.lastVerdict).toBe('perfect')
  })

  it('leaves a dish with no cooks without a day or a verdict', () => {
    expect(summaryOf('new-dish')).toMatchObject({ cookCount: 0, lastDay: undefined, lastVerdict: undefined })
  })
})

describe('homeDishes', () => {
  it('puts the dish cooked most recently first', () => {
    expect(namesOf('')).toEqual(["מג'דרה", 'שקשוקה', 'Pasta ברוטב פטריות', 'חריימה'])
  })

  it('orders dishes cooked on the same day by when their last cook was added', () => {
    const sameDay = {
      dishes: [
        dish({ id: 'older-dish', name: 'אורז', createdAt: CREATED_AT }),
        dish({ id: 'newer-dish', name: 'חומוס', createdAt: CREATED_AT + 1 }),
      ],
      cooks: [
        cook({ id: 'rice-1', dishId: 'older-dish', day: '2026-11-28', createdAt: CREATED_AT + 20 }),
        cook({ id: 'hummus-1', dishId: 'newer-dish', day: '2026-11-28', createdAt: CREATED_AT + 10 }),
      ],
    }

    expect(homeDishes(summarizeDishes(sameDay), '').map(({ dish: { name } }) => name)).toEqual(['אורז', 'חומוס'])
  })

  it('filters by name, ignoring case and spaces around the query', () => {
    expect(namesOf('  pasta ')).toEqual(['Pasta ברוטב פטריות'])
    expect(namesOf('שק')).toEqual(['שקשוקה'])
  })
})

describe('waitingCount', () => {
  it('counts the dishes with a note waiting', () => {
    expect(waitingCount(summarizeDishes(records))).toBe(1)
  })
})
