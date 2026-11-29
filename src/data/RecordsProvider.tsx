import { useLiveQuery } from 'dexie-react-hooks'
import { type ReactNode, useMemo } from 'react'
import { readCooks, readDishes, RecordsContext } from './recordsContext'

export function RecordsProvider({ children }: { children: ReactNode }) {
  const dishes = useLiveQuery(readDishes)
  const cooks = useLiveQuery(readCooks)

  const records = useMemo(() => (dishes && cooks ? { dishes, cooks } : undefined), [dishes, cooks])

  return <RecordsContext value={records}>{children}</RecordsContext>
}
