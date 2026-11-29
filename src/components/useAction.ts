import { COMMON_COPY } from '../copy/common'
import { DuplicateNameError } from '../data/errors'
import { useMessageToast } from './useMessageToast'

export const failureMessage = (failure: unknown) =>
  failure instanceof DuplicateNameError ? COMMON_COPY.duplicateName : COMMON_COPY.actionFailed

export function useAction() {
  const toast = useMessageToast()

  return <Result>(action: () => Promise<Result>, onDone?: (result: Result) => void, onFailed?: () => void) =>
    void action().then(onDone, (failure: unknown) => {
      onFailed?.()
      void toast(failureMessage(failure))
    })
}
