import { useId } from 'react'
import { Magnet } from '../../components/Magnet'
import { COMMON_COPY } from '../../copy/common'
import type { NextTimeNote } from '../../domain/waitingNote'
import { DISH_COPY } from './copy'

type NotePanelProps = {
  note: NextTimeNote
  cookNumber: number
}

export function NotePanel({ note, cookNumber }: NotePanelProps) {
  const labelId = useId()

  return (
    <section className="panel dish-note" aria-labelledby={labelId}>
      <div className="dish-note-label">
        <Magnet size="large" />
        <span id={labelId}>{COMMON_COPY.nextTime}</span>
      </div>
      <p className="next-time-text dish-note-text">
        {note.text}
      </p>
      <p className="dish-note-footer">{DISH_COPY.writtenAfter(cookNumber)}</p>
    </section>
  )
}
