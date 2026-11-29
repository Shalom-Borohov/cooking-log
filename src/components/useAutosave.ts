import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

const AUTOSAVE_PAUSE_MS = 400

const VISIBILITY_EVENT = 'visibilitychange'

type PendingText = { text: string }

type Timer = ReturnType<typeof setTimeout>

export function useAutosave(saveText: (text: string) => void) {
  const pending = useRef<PendingText | undefined>(undefined)
  const timer = useRef<Timer | undefined>(undefined)
  const latestSave = useRef(saveText)

  useLayoutEffect(() => {
    latestSave.current = saveText
  })

  const flush = useCallback(() => {
    clearTimeout(timer.current)

    if (pending.current) {
      latestSave.current(pending.current.text)
      pending.current = undefined
    }
  }, [])

  useEffect(() => {
    const flushWhenHidden = () => {
      if (document.visibilityState === 'hidden') {
        flush()
      }
    }

    document.addEventListener(VISIBILITY_EVENT, flushWhenHidden)

    return () => {
      document.removeEventListener(VISIBILITY_EVENT, flushWhenHidden)
      flush()
    }
  }, [flush])

  function write(text: string) {
    pending.current = { text }
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, AUTOSAVE_PAUSE_MS)
  }

  return { write, flush }
}
