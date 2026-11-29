import { useState } from 'react'
import { Magnet } from '../../components/Magnet'
import { useAutosave } from '../../components/useAutosave'
import { COMMON_COPY } from '../../copy/common'
import { COOK_COPY } from './copy'

type NextTimeFieldProps = {
  savedNote: string | undefined
  onSave: (note: string) => void
}

const NOTE_ROWS = 1

const hasWords = (text: string) => Boolean(text.trim())

export function NextTimeField({ savedNote, onSave }: NextTimeFieldProps) {
  const [isWritten, setWritten] = useState(savedNote !== undefined)
  const { write, flush } = useAutosave(onSave)

  function type(note: string) {
    setWritten(hasWords(note))
    write(note)
  }

  return (
    <label className="cook-next-time">
      <Magnet size="medium" isPlaced={isWritten} />
      <textarea
        className={isWritten ? 'cook-next-time-field next-time-text' : 'cook-next-time-field'}
        dir="auto"
        rows={NOTE_ROWS}
        aria-label={COMMON_COPY.nextTime}
        placeholder={COOK_COPY.nextTimePlaceholder}
        defaultValue={savedNote}
        onChange={(event) => type(event.target.value)}
        onBlur={flush}
      />
    </label>
  )
}
