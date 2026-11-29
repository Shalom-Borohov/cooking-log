import { Magnet } from '../../components/Magnet'
import type { NextTimeNote } from '../../domain/waitingNote'
import { COOK_COPY } from './copy'

export function LastNote({ note }: { note: NextTimeNote }) {
  return (
    <section className="panel cook-last-note">
      <h2 className="cook-last-note-label">
        <Magnet size="medium" />
        {COOK_COPY.lastNote}
      </h2>
      <p className="cook-last-note-text next-time-text">
        {note.text}
      </p>
    </section>
  )
}
