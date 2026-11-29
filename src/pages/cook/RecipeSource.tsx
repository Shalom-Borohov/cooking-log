import { useState } from 'react'
import { LinkIcon } from '../../components/icons'
import { RecipeSourceSheet } from '../../components/RecipeSourceSheet'
import { COMMON_COPY } from '../../copy/common'
import type { Dish } from '../../domain/types'
import { webAddressOf } from '../../domain/webAddress'

export function RecipeSourceButton({ dish }: { dish: Dish }) {
  const [isOpen, setOpen] = useState(false)

  return (
    <>
      <button type="button" className="quiet-button" onClick={() => setOpen(true)}>
        <LinkIcon />
        {COMMON_COPY.recipeSource}
      </button>
      <RecipeSourceSheet dish={dish} isOpen={isOpen} onClose={() => setOpen(false)} />
    </>
  )
}

export function RecipeSourceLine({ sourceText }: { sourceText: string }) {
  const address = webAddressOf(sourceText)

  return address ? (
    <a className="cook-source-line" dir="auto" href={address} target="_blank" rel="noopener noreferrer">
      {sourceText}
    </a>
  ) : (
    <p className="cook-source-line" dir="auto">
      {sourceText}
    </p>
  )
}
