import { useIonRouter } from '@ionic/react'
import { useMemo } from 'react'
import { SearchField } from '../../components/SearchField'
import { useToday } from '../../components/useToday'
import { COMMON_COPY } from '../../copy/common'
import { type DishSummary, homeDishes, summarizeDishes, waitingCount } from '../../domain/homeList'
import type { Records } from '../../domain/types'
import { dishPath } from '../../navigation/paths'
import { HOME_COPY } from './copy'
import { DishRow } from './DishRow'

type HomeListProps = {
  records: Records
  query: string
  onQueryChange: (query: string) => void
}

function MatchingDishes({ shown }: { shown: DishSummary[] }) {
  const router = useIonRouter()
  const today = useToday()

  if (shown.length === 0) {
    return <p className="empty-note">{HOME_COPY.noMatch}</p>
  }

  return (
    <ul className="panel dish-list" aria-label={COMMON_COPY.appName}>
      {shown.map((summary) => (
        <DishRow
          key={summary.dish.id}
          summary={summary}
          today={today}
          onOpen={(dishId) => router.push(dishPath(dishId))}
        />
      ))}
    </ul>
  )
}

export function HomeList({ records, query, onQueryChange }: HomeListProps) {
  const summaries = useMemo(() => summarizeDishes(records), [records])
  const hasDishes = summaries.length > 0

  return (
    <>
      <div className="home-heading">
        <h1 className="page-title">{COMMON_COPY.appName}</h1>
        {hasDishes && <p className="page-meta">{HOME_COPY.counts(summaries.length, waitingCount(summaries))}</p>}
      </div>
      {hasDishes ? (
        <>
          <div className="home-search">
            <SearchField query={query} placeholder={HOME_COPY.searchPlaceholder} onQueryChange={onQueryChange} />
          </div>
          <MatchingDishes shown={homeDishes(summaries, query)} />
        </>
      ) : (
        <p className="empty-note">{HOME_COPY.noDishes}</p>
      )}
    </>
  )
}
