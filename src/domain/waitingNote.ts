import { newestFirst, oldestFirst } from './cookOrder'
import type { Cook } from './types'

export type NextTimeNote = {
  text: string
  cookId: string
}

const isInProgress = ({ verdict, nextTime }: Cook) => verdict === undefined && nextTime === undefined

const noteOf = ({ id, nextTime }: Cook): NextTimeNote | undefined =>
  nextTime === undefined ? undefined : { text: nextTime, cookId: id }

export function waitingNote(cooks: Cook[]): NextTimeNote | undefined {
  const judged = newestFirst(cooks).find((cook) => !isInProgress(cook))

  return judged && noteOf(judged)
}

export function noteBefore(cooks: Cook[], cookId: string): NextTimeNote | undefined {
  const ordered = oldestFirst(cooks)

  return waitingNote(ordered.slice(0, ordered.findIndex(({ id }) => id === cookId)))
}
