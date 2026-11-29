import { ChevronIcon } from '../../components/icons'
import { Magnet } from '../../components/Magnet'
import { agoText } from '../../copy/agoText'
import { COMMON_COPY, VERDICT_WORDS } from '../../copy/common'
import { joinParts } from '../../copy/joinParts'
import type { DishSummary } from '../../domain/homeList'
import { HOME_COPY } from './copy'

type DishRowProps = {
  summary: DishSummary
  today: string
  onOpen: (dishId: string) => void
}

function DishDetail({ summary, today }: Omit<DishRowProps, 'onOpen'>) {
  const { waiting, lastDay, cookCount } = summary

  if (waiting) {
    return (
      <span className="dish-detail">
        <Magnet size="small" />
        <span className="dish-detail-text next-time-text">
          {waiting.text}
        </span>
      </span>
    )
  }

  const history = lastDay ? joinParts([agoText(lastDay, today), COMMON_COPY.cookCount(cookCount)]) : HOME_COPY.noCooks

  return (
    <span className="dish-detail">
      <span className="dish-detail-text">{history}</span>
    </span>
  )
}

export function DishRow({ summary, today, onOpen }: DishRowProps) {
  const { dish, lastVerdict } = summary

  return (
    <li>
      <button type="button" className="dish-row" onClick={() => onOpen(dish.id)}>
        <span className="dish-text">
          <span className="dish-name">
            {dish.name}
          </span>
          <DishDetail summary={summary} today={today} />
        </span>
        <span className="dish-end">
          {lastVerdict && <span className="dish-verdict">{VERDICT_WORDS[lastVerdict]}</span>}
          <ChevronIcon />
        </span>
      </button>
    </li>
  )
}
