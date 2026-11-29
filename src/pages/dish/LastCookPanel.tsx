import { Thumbnail } from '../../components/Thumbnail'
import { VerdictWord } from '../../components/VerdictWord'
import { COMMON_COPY } from '../../copy/common'
import type { NumberedCook } from '../../domain/cookOrder'
import { DISH_COPY } from './copy'

type LastCookPanelProps = {
  lastCook: NumberedCook
  dishName: string
  today: string
  onOpen: () => void
}

export function LastCookPanel({ lastCook: { cook, number }, dishName, today, onOpen }: LastCookPanelProps) {
  return (
    <section className="panel last-cook" aria-label={DISH_COPY.lastCook}>
      <button type="button" className="last-cook-button" onClick={onOpen}>
        <span className="last-cook-header">
          <span className="last-cook-title">{DISH_COPY.cookTitle(number, cook.day, today)}</span>
          {cook.verdict && <VerdictWord verdict={cook.verdict} />}
        </span>
        <span className="last-cook-body">
          {cook.method ? (
            <span className="last-cook-method">
              {cook.method}
            </span>
          ) : (
            <span className="last-cook-method is-empty">{DISH_COPY.noMethod}</span>
          )}
          {cook.photoId && (
            <Thumbnail photoId={cook.photoId} alt={COMMON_COPY.photoOf(dishName)} className="photo-tile" />
          )}
        </span>
      </button>
    </section>
  )
}
