import { PhotoButton } from '../../components/PhotoButton'
import { DECORATIVE_IMAGE, Thumbnail } from '../../components/Thumbnail'
import { useConfirmDelete } from '../../components/useConfirmDelete'
import { usePhotoPick } from '../../components/usePhotoPick'
import { ViewablePhoto } from '../../components/ViewablePhoto'
import { COMMON_COPY } from '../../copy/common'
import { removeCookPhoto, setCookPhoto } from '../../data/cooksRepo'

type CookPhotoButtonProps = {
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

export function CookPhotoButton({ cookId, hasPhoto, onSaved }: CookPhotoButtonProps) {
  const pickPhoto = usePhotoPick((photo) => setCookPhoto(cookId, photo).then(onSaved))

  return <PhotoButton hasPhoto={hasPhoto} onPick={pickPhoto} />
}

export function CookPhotoView({ cookId, photoId, name, onSaved }: CookPhotoViewProps) {
  const confirmDelete = useConfirmDelete()

  function askToRemove() {
    confirmDelete({
      header: COMMON_COPY.deletePhotoQuestion,
      message: COMMON_COPY.deletePhotoMessage,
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
        {COMMON_COPY.deletePhoto}
      </button>
    </div>
  )
}
