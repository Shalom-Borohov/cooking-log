import { useIonRouter } from '@ionic/react'
import { useConfirmDelete } from '../../components/useConfirmDelete'
import { COMMON_COPY } from '../../copy/common'
import { deleteCook } from '../../data/cooksRepo'
import type { Cook } from '../../domain/types'
import { dishPath } from '../../navigation/paths'
import { COOK_COPY } from './copy'

type DeleteCookButtonProps = {
  cook: Cook
  title: string
}

export function DeleteCookButton({ cook, title }: DeleteCookButtonProps) {
  const router = useIonRouter()
  const confirmDelete = useConfirmDelete()

  const askToDelete = () =>
    confirmDelete({
      header: COMMON_COPY.deleteQuestion(title),
      message: cook.photoId ? COOK_COPY.deleteWithPhotoMessage : COOK_COPY.deleteMessage,
      remove: () => deleteCook(cook.id),
      onDeleted: () => router.push(dishPath(cook.dishId), 'back', 'replace'),
    })

  return (
    <button type="button" className="danger-button cook-delete-button" onClick={askToDelete}>
      {COOK_COPY.deleteCook}
    </button>
  )
}
