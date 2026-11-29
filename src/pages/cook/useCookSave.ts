import { useRef, useState } from 'react'
import { useAction } from '../../components/useAction'
import { type CookChanges, updateCook } from '../../data/cooksRepo'

export type SaveCook = (changes: CookChanges) => void

export function useCookSave(cookId: string) {
  const [isSaved, setSaved] = useState(false)
  const latestSave = useRef(0)
  const run = useAction()
  const markSaved = () => setSaved(true)

  const save: SaveCook = (changes) => {
    latestSave.current += 1

    const thisSave = latestSave.current

    setSaved(false)
    run(
      () => updateCook(cookId, changes),
      () => setSaved(thisSave === latestSave.current),
      () => setSaved(false),
    )
  }

  return { isSaved, save, markSaved }
}
