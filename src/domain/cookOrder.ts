import type { Cook } from './types'

const FIRST_COOK_NUMBER = 1

const byDayThenAdded = (first: Cook, second: Cook) =>
  first.day === second.day ? first.createdAt - second.createdAt : first.day < second.day ? -1 : 1

export const oldestFirst = (cooks: Cook[]) => cooks.toSorted(byDayThenAdded)

export const newestFirst = (cooks: Cook[]) => oldestFirst(cooks).toReversed()

export const cooksOfDish = (cooks: Cook[], dishId: string) => oldestFirst(cooks.filter((cook) => cook.dishId === dishId))

export type NumberedCook = {
  cook: Cook
  number: number
}

export const numberedNewestFirst = (cooks: Cook[]): NumberedCook[] =>
  oldestFirst(cooks)
    .map((cook, index) => ({ cook, number: index + FIRST_COOK_NUMBER }))
    .toReversed()

export function cookNumber(cooks: Cook[], cookId: string) {
  const index = oldestFirst(cooks).findIndex(({ id }) => id === cookId)

  return index + FIRST_COOK_NUMBER
}

const isEmptyCook = ({ method, verdict, nextTime, photoId }: Cook) =>
  method === undefined && verdict === undefined && nextTime === undefined && photoId === undefined

export function reusableTodayCook(cooks: Cook[], today: string) {
  const [newest] = newestFirst(cooks)

  return newest && newest.day === today && isEmptyCook(newest) ? newest : undefined
}
