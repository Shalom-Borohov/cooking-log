import { useIonRouter } from '@ionic/react'
import { useStartCook } from '../../components/useStartCook'
import { createDish } from '../../data/dishesRepo'
import { cookPath } from '../../navigation/paths'

export function usePickDish(onPicked: () => void) {
  const router = useIonRouter()

  const startOn = useStartCook((dishId, cookId) => {
    onPicked()
    router.push(cookPath(dishId, cookId))
  })

  return {
    pick: (dishId: string) => startOn(async () => dishId),
    create: (name: string) => startOn(() => createDish(name, Date.now())),
  }
}
