import { dayDateToLocal } from './dayDate'

const DAY_MILLISECONDS = 24 * 60 * 60 * 1000

const DAYS_IN_WEEK = 7

const DAYS_IN_MONTH = 30

const DAYS_IN_YEAR = 365

export type ElapsedUnit = 'day' | 'week' | 'month' | 'year'

type Elapsed = { unit: ElapsedUnit; count: number }

export const daysBetween = (earlier: string, later: string) =>
  Math.round((dayDateToLocal(later).getTime() - dayDateToLocal(earlier).getTime()) / DAY_MILLISECONDS)

export function elapsedSince(day: string, today: string): Elapsed {
  const days = Math.max(0, daysBetween(day, today))

  if (days < DAYS_IN_WEEK) {
    return { unit: 'day', count: days }
  }

  if (days < DAYS_IN_MONTH) {
    return { unit: 'week', count: Math.floor(days / DAYS_IN_WEEK) }
  }

  if (days < DAYS_IN_YEAR) {
    return { unit: 'month', count: Math.floor(days / DAYS_IN_MONTH) }
  }

  return { unit: 'year', count: Math.floor(days / DAYS_IN_YEAR) }
}
