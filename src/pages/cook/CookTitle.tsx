import { ChevronIcon } from '../../components/icons'
import { useToday } from '../../components/useToday'
import { cookDayText, isPickableDay } from './cookDay'
import { COOK_COPY } from './copy'

type CookTitleProps = {
  title: string
  day: string
  onDayChange: (day: string) => void
}

export function CookTitle({ title, day, onDayChange }: CookTitleProps) {
  const today = useToday()

  function pick(pickedDay: string) {
    if (isPickableDay(pickedDay, today)) {
      onDayChange(pickedDay)
    }
  }

  return (
    <header className="cook-title-row">
      <h1 className="cook-title">{title}</h1>
      <label className="cook-date">
        <span className="cook-date-pill">
          <span>{cookDayText(day, today)}</span>
          <ChevronIcon />
        </span>
        <input
          className="cook-date-input"
          type="date"
          aria-label={COOK_COPY.date}
          value={day}
          max={today}
          onChange={(event) => pick(event.target.value)}
        />
      </label>
    </header>
  )
}
