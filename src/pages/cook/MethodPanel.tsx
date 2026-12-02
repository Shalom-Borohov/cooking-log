import { useId } from 'react'
import { useAutosave } from '../../components/useAutosave'
import { COMMON_COPY } from '../../copy/common'
import type { Cook, Dish } from '../../domain/types'
import { CookPhotoButton, CookPhotoView } from './CookPhoto'
import { COOK_COPY } from './copy'
import { RecipeSourceButton, RecipeSourceLine } from './RecipeSource'
import type { SaveCook } from './useCookSave'

type MethodPanelProps = {
  dish: Dish
  cook: Cook
  save: SaveCook
  onSaved: () => void
}

const METHOD_ROWS = 3

export function MethodPanel({ dish, cook, save, onSaved }: MethodPanelProps) {
  const labelId = useId()
  const { write, flush } = useAutosave((method) => save({ method }))

  return (
    <section className="panel cook-moment">
      <h2 className="cook-moment-label" id={labelId}>
        {COMMON_COPY.method}
      </h2>
      <textarea
        aria-labelledby={labelId}
        className="cook-method-field"
        dir="auto"
        rows={METHOD_ROWS}
        placeholder={COOK_COPY.methodPlaceholder}
        defaultValue={cook.method}
        onChange={(event) => write(event.target.value)}
        onBlur={flush}
      />
      {cook.photoId && <CookPhotoView cookId={cook.id} photoId={cook.photoId} name={dish.name} onSaved={onSaved} />}
      <div className="cook-quiet-buttons">
        <CookPhotoButton cookId={cook.id} hasPhoto={cook.photoId !== undefined} onSaved={onSaved} />
        <RecipeSourceButton dish={dish} />
      </div>
      {dish.sourceText && <RecipeSourceLine sourceText={dish.sourceText} />}
    </section>
  )
}
