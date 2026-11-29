import { BackHeader } from '../../components/BackHeader'
import { MoreIcon } from '../../components/icons'
import { COMMON_COPY } from '../../copy/common'
import { HOME_PATH } from '../../navigation/paths'

export function DishHeader({ onMore }: { onMore?: () => void }) {
  return (
    <BackHeader
      backPath={HOME_PATH}
      backText={COMMON_COPY.appName}
      end={
        onMore && (
          <button type="button" className="round-button dish-more-button" aria-label={COMMON_COPY.more} onClick={onMore}>
            <MoreIcon />
          </button>
        )
      }
    />
  )
}
