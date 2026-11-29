import { useIonActionSheet, useIonRouter } from '@ionic/react'
import { useConfirmDelete } from '../../components/useConfirmDelete'
import { useNamePrompt } from '../../components/useNamePrompt'
import { COMMON_COPY } from '../../copy/common'
import { deleteDish, renameDish } from '../../data/dishesRepo'
import type { Dish } from '../../domain/types'
import { HOME_PATH } from '../../navigation/paths'
import { DISH_COPY } from './copy'

export function useDishMenu(openRecipeSource: () => void) {
  const [presentActionSheet] = useIonActionSheet()
  const router = useIonRouter()
  const askName = useNamePrompt()
  const confirmDelete = useConfirmDelete()

  const askNewName = ({ id, name }: Dish) =>
    askName({
      header: DISH_COPY.rename,
      placeholder: COMMON_COPY.dishName,
      confirmText: COMMON_COPY.save,
      currentName: name,
      save: (newName) => renameDish(id, newName),
    })

  const askToDelete = ({ id, name }: Dish) =>
    confirmDelete({
      header: COMMON_COPY.deleteQuestion(name),
      message: DISH_COPY.deleteMessage,
      remove: () => deleteDish(id),
      onDeleted: () => router.push(HOME_PATH, 'back', 'replace'),
    })

  return (dish: Dish) =>
    void presentActionSheet({
      buttons: [
        { text: DISH_COPY.rename, handler: () => askNewName(dish) },
        { text: COMMON_COPY.recipeSource, handler: openRecipeSource },
        { text: DISH_COPY.deleteDish, role: 'destructive', handler: () => askToDelete(dish) },
        { text: COMMON_COPY.cancel, role: 'cancel' },
      ],
    })
}
