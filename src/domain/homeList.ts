import { cooksOfDish } from './cookOrder'
import { dayDateOf } from './dayDate'
import { normalizeText } from './text'
import type { Dish, Records, Verdict } from './types'
import { type NextTimeNote, waitingNote } from './waitingNote'

export type DishSummary = {
  dish: Dish
  cookCount: number
  lastDay: string | undefined
  lastAddedAt: number | undefined
  lastVerdict: Verdict | undefined
  waiting: NextTimeNote | undefined
}

export const summarizeDishes = ({ dishes, cooks }: Records): DishSummary[] =>
  dishes.map((dish) => {
    const dishCooks = cooksOfDish(cooks, dish.id)
    const newest = dishCooks.toReversed()

    return {
      dish,
      cookCount: dishCooks.length,
      lastDay: newest[0]?.day,
      lastAddedAt: newest[0]?.createdAt,
      lastVerdict: newest.find(({ verdict }) => verdict !== undefined)?.verdict,
      waiting: waitingNote(dishCooks),
    }
  })

const activityDay = ({ dish, lastDay }: DishSummary) => lastDay ?? dayDateOf(dish.createdAt)

const activityTime = ({ dish, lastAddedAt }: DishSummary) => lastAddedAt ?? dish.createdAt

const recentFirst = (first: DishSummary, second: DishSummary) =>
  activityDay(second).localeCompare(activityDay(first)) || activityTime(second) - activityTime(first)

export function homeDishes(summaries: DishSummary[], query: string) {
  const wanted = normalizeText(query)

  return summaries.filter(({ dish }) => normalizeText(dish.name).includes(wanted)).toSorted(recentFirst)
}

export const waitingCount = (summaries: DishSummary[]) => summaries.filter(({ waiting }) => waiting).length
