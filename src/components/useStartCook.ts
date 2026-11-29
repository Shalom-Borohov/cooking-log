import { useRef } from 'react'
import { startCook } from '../data/cooksRepo'
import { dayDateOf } from '../domain/dayDate'
import { failureMessage } from './useAction'
import { useMessageToast } from './useMessageToast'

export function useStartCook(onStarted: (dishId: string, cookId: string) => void) {
  const toast = useMessageToast()
  const isStarting = useRef(false)

  return async (findDishId: () => Promise<string>) => {
    if (isStarting.current) {
      return
    }

    isStarting.current = true

    try {
      const dishId = await findDishId()
      const now = Date.now()
      const cookId = await startCook(dishId, dayDateOf(now), now)

      onStarted(dishId, cookId)
    } catch (failure) {
      void toast(failureMessage(failure))
    } finally {
      isStarting.current = false
    }
  }
}
