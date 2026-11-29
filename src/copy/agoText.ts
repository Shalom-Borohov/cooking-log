import { type ElapsedUnit, elapsedSince } from '../domain/elapsed'
import { SINGLE } from './common'

const PAIR = 2

const SAME_DAY = 0

type UnitWords = { single: string; pair: string; many: (count: number) => string }

const UNIT_WORDS: Record<ElapsedUnit, UnitWords> = {
  day: { single: 'אתמול', pair: 'לפני יומיים', many: (count) => `לפני ${count} ימים` },
  week: { single: 'לפני שבוע', pair: 'לפני שבועיים', many: (count) => `לפני ${count} שבועות` },
  month: { single: 'לפני חודש', pair: 'לפני חודשיים', many: (count) => `לפני ${count} חודשים` },
  year: { single: 'לפני שנה', pair: 'לפני שנתיים', many: (count) => `לפני ${count} שנים` },
}

const TODAY_WORD = 'היום'

export function agoText(day: string, today: string) {
  const { unit, count } = elapsedSince(day, today)

  if (count === SAME_DAY) {
    return TODAY_WORD
  }

  const words = UNIT_WORDS[unit]

  if (count === SINGLE) {
    return words.single
  }

  return count === PAIR ? words.pair : words.many(count)
}
