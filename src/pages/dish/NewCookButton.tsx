import { useIonRouter } from '@ionic/react'
import { PlusIcon } from '../../components/icons'
import { useStartCook } from '../../components/useStartCook'
import { COMMON_COPY } from '../../copy/common'
import { cookPath } from '../../navigation/paths'

export function NewCookButton({ dishId }: { dishId: string }) {
  const router = useIonRouter()
  const startOn = useStartCook((startedDishId, cookId) => router.push(cookPath(startedDishId, cookId)))

  return (
    <button type="button" className="primary-button floating-button" onClick={() => void startOn(async () => dishId)}>
      <PlusIcon />
      {COMMON_COPY.newCook}
    </button>
  )
}
