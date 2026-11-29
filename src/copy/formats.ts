import { dayDateToLocal, dayYear } from '../domain/dayDate'

const DAY_AND_MONTH_NAME = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long' })

const DAY_MONTH_NAME_AND_YEAR = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long', year: 'numeric' })

export function dayAndMonthName(dayDate: string, today: string) {
  const format = dayYear(dayDate) === dayYear(today) ? DAY_AND_MONTH_NAME : DAY_MONTH_NAME_AND_YEAR

  return format.format(dayDateToLocal(dayDate))
}
