import { useIonRouter } from '@ionic/react'
import { BackHeader } from '../../components/BackHeader'
import { TickIcon } from '../../components/icons'
import { COOK_COPY } from './copy'

type CookHeaderProps = {
  backPath: string
  backText: string
  isSaved: boolean
}

const SAVED_TICK_SIZE = 16

export function CookHeader({ backPath, backText, isSaved }: CookHeaderProps) {
  const router = useIonRouter()

  function backToDish() {
    if (router.routeInfo.pushedByRoute === backPath) {
      router.goBack()

      return
    }

    router.push(backPath, 'back', 'replace')
  }

  return (
    <BackHeader
      backPath={backPath}
      backText={backText}
      onBack={backToDish}
      end={
        <span className="cook-saved-mark" role="status">
          {isSaved && (
            <>
              <TickIcon size={SAVED_TICK_SIZE} />
              {COOK_COPY.saved}
            </>
          )}
        </span>
      }
    />
  )
}
