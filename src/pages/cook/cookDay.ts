import { dayAndMonthName } from '../../copy/formats'
import { daysBetween } from '../../domain/elapsed'
import { COOK_COPY } from './copy'

const ONE_DAY = 1

export function cookDayText(day: string, today: string) {
  const date = dayAndMonthName(day, today)

  if (day === today) {
    return COOK_COPY.today(date)
  }

  return daysBetween(day, today) === ONE_DAY ? COOK_COPY.yesterday(date) : date
}

export const isPickableDay = (day: string, today: string) => Boolean(day) && day <= today
