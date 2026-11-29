import { ChevronIcon } from '../../components/icons'
import { VERDICT_WORDS } from '../../copy/common'
import type { NumberedCook } from '../../domain/cookOrder'
import { DISH_COPY } from './copy'

type EarlierCooksProps = {
  cooks: NumberedCook[]
  today: string
  onOpen: (cookId: string) => void
}

export function EarlierCooks({ cooks, today, onOpen }: EarlierCooksProps) {
  return (
    <section className="panel earlier-cooks" aria-label={DISH_COPY.earlierCooks}>
      {cooks.map(({ cook, number }) => (
        <button key={cook.id} type="button" className="earlier-row" onClick={() => onOpen(cook.id)}>
          <span>{DISH_COPY.cookTitle(number, cook.day, today)}</span>
          <span className="earlier-verdict">
            {cook.verdict && VERDICT_WORDS[cook.verdict]}
            <ChevronIcon />
          </span>
        </button>
      ))}
    </section>
  )
}
