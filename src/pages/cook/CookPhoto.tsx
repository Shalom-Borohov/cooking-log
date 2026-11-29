import { CameraIcon } from '../../components/icons'
import { PhotoInput } from '../../components/PhotoInputs'
import { DECORATIVE_IMAGE, Thumbnail } from '../../components/Thumbnail'
import { useConfirmDelete } from '../../components/useConfirmDelete'
import { usePhotoPick } from '../../components/usePhotoPick'
import { ViewablePhoto } from '../../components/ViewablePhoto'
import { COMMON_COPY } from '../../copy/common'
import { removeCookPhoto, setCookPhoto } from '../../data/cooksRepo'
import { COOK_COPY } from './copy'

type PhotoButtonProps = {
  cookId: string
  hasPhoto: boolean
  onSaved: () => void
}

type CookPhotoViewProps = {
  cookId: string
  photoId: string
  name: string
  onSaved: () => void
}

const BUTTON_ICON_SIZE = 18

export function PhotoButton({ cookId, hasPhoto, onSaved }: PhotoButtonProps) {
  const pickPhoto = usePhotoPick((photo) => setCookPhoto(cookId, photo).then(onSaved))

  return (
    <PhotoInput className="quiet-button cook-photo-button" opensCamera={false} onPick={pickPhoto}>
      <CameraIcon size={BUTTON_ICON_SIZE} />
      <span>{hasPhoto ? COOK_COPY.replacePhoto : COMMON_COPY.photo}</span>
    </PhotoInput>
  )
}

export function CookPhotoView({ cookId, photoId, name, onSaved }: CookPhotoViewProps) {
  const confirmDelete = useConfirmDelete()

  function askToRemove() {
    confirmDelete({
      header: COMMON_COPY.removePhotoQuestion,
      message: COMMON_COPY.removePhotoMessage,
      remove: () => removeCookPhoto(cookId),
      onDeleted: onSaved,
    })
  }

  return (
    <div className="cook-photo">
      <ViewablePhoto photoId={photoId} name={name} className="cook-photo-view">
        <Thumbnail photoId={photoId} alt={DECORATIVE_IMAGE} className="photo-tile" />
      </ViewablePhoto>
      <button type="button" className="danger-button cook-photo-remove" onClick={askToRemove}>
        {COMMON_COPY.removePhoto}
      </button>
    </div>
  )
}
