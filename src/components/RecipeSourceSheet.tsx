import { IonContent } from '@ionic/react'
import { useState } from 'react'
import { COMMON_COPY } from '../copy/common'
import { removeSourcePhoto, setSourcePhoto, setSourceText } from '../data/dishesRepo'
import type { Dish } from '../domain/types'
import { webAddressOf } from '../domain/webAddress'
import { LinkIcon } from './icons'
import { NoteField } from './NoteField'
import { PhotoInputs } from './PhotoInputs'
import './RecipeSourceSheet.css'
import { SheetHeader } from './SheetHeader'
import { SheetModal } from './SheetModal'
import { DECORATIVE_IMAGE, Thumbnail } from './Thumbnail'
import { useAction } from './useAction'
import { useAutosave } from './useAutosave'
import { useConfirmDelete } from './useConfirmDelete'
import { usePhotoPick } from './usePhotoPick'
import { ViewablePhoto } from './ViewablePhoto'

type RecipeSourceSheetProps = {
  dish: Dish
  isOpen: boolean
  onClose: () => void
}

const SOURCE_FIELD_ROWS = 3

function RecipeSourceForm({ dish }: { dish: Dish }) {
  const [text, setText] = useState(dish.sourceText)
  const run = useAction()
  const confirmDelete = useConfirmDelete()
  const pickPhoto = usePhotoPick((photo) => setSourcePhoto(dish.id, photo))
  const { write: saveSoon, flush } = useAutosave((sourceText) => run(() => setSourceText(dish.id, sourceText)))
  const address = webAddressOf(text)

  function write(nextText: string) {
    setText(nextText)
    saveSoon(nextText)
  }

  function askToRemovePhoto() {
    confirmDelete({
      header: COMMON_COPY.removePhotoQuestion,
      message: COMMON_COPY.removePhotoMessage,
      remove: () => removeSourcePhoto(dish.id),
    })
  }

  return (
    <div className="sheet-body recipe-source">
      <NoteField
        label={COMMON_COPY.recipeSourceField}
        rows={SOURCE_FIELD_ROWS}
        defaultValue={dish.sourceText}
        onChange={(event) => write(event.target.value)}
        onBlur={flush}
      />
      {address && (
        <a className="quiet-button recipe-source-link" href={address} target="_blank" rel="noopener noreferrer">
          <LinkIcon />
          {COMMON_COPY.openLink}
        </a>
      )}
      {dish.sourcePhotoId ? (
        <div className="recipe-source-photo">
          <ViewablePhoto photoId={dish.sourcePhotoId} name={dish.name} className="recipe-source-thumbnail">
            <Thumbnail photoId={dish.sourcePhotoId} alt={DECORATIVE_IMAGE} className="photo-tile" />
          </ViewablePhoto>
          <button type="button" className="danger-button" onClick={askToRemovePhoto}>
            {COMMON_COPY.removePhoto}
          </button>
        </div>
      ) : (
        <PhotoInputs cameraLabel={COMMON_COPY.takePhoto} libraryLabel={COMMON_COPY.choosePhoto} onPick={pickPhoto} />
      )}
    </div>
  )
}

export function RecipeSourceSheet({ dish, isOpen, onClose }: RecipeSourceSheetProps) {
  const [isFormShown, setFormShown] = useState(false)

  return (
    <SheetModal
      name={COMMON_COPY.recipeSource}
      isOpen={isOpen}
      onWillPresent={() => setFormShown(true)}
      onDidDismiss={() => {
        setFormShown(false)
        onClose()
      }}
    >
      <SheetHeader title={COMMON_COPY.recipeSource} end={{ text: COMMON_COPY.done, onTap: onClose }} />
      <IonContent>{isFormShown && <RecipeSourceForm dish={dish} />}</IonContent>
    </SheetModal>
  )
}
