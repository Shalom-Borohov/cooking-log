import { IonContent } from '@ionic/react'
import { type RefObject, useEffect, useMemo, useState } from 'react'
import { PlusIcon } from '../../components/icons'
import { handKeyboardTo } from '../../components/keyboardHold'
import { EMPTY_QUERY, SearchField } from '../../components/SearchField'
import { SheetHeader } from '../../components/SheetHeader'
import { COMMON_COPY } from '../../copy/common'
import { type DishSummary, homeDishes, summarizeDishes } from '../../domain/homeList'
import { isSameName } from '../../domain/text'
import type { Records } from '../../domain/types'
import { HOME_COPY } from './copy'
import { usePickDish } from './usePickDish'

type PickerBodyProps = {
  records: Records
  startingQuery: string
  isPresented: boolean
  searchInput: RefObject<HTMLInputElement | null>
  onCookStarted: () => void
  onClose: () => void
}

const exactNameFirst = (matching: DishSummary[], isTypedName: (summary: DishSummary) => boolean) =>
  matching.toSorted((first, second) => Number(isTypedName(second)) - Number(isTypedName(first)))

export function PickerBody({
  records,
  startingQuery,
  isPresented,
  searchInput,
  onCookStarted,
  onClose,
}: PickerBodyProps) {
  const [query, setQuery] = useState(startingQuery)
  const { pick, create } = usePickDish(() => {
    onCookStarted()
    onClose()
  })
  const summaries = useMemo(() => summarizeDishes(records), [records])
  const typedName = query.trim()
  const isTypedName = ({ dish }: DishSummary) => isSameName(dish.name, typedName)
  const shown = exactNameFirst(homeDishes(summaries, query), isTypedName)
  const isNewName = typedName !== EMPTY_QUERY && !shown.some(isTypedName)

  useEffect(() => {
    if (!isPresented) {
      return
    }

    const typedWhileOpening = handKeyboardTo(searchInput.current)

    if (typedWhileOpening) {
      setQuery(typedWhileOpening)
    }
  }, [isPresented, searchInput])

  function doFirstRow() {
    if (isNewName) {
      void create(typedName)

      return
    }

    if (typedName !== EMPTY_QUERY && shown.length > 0) {
      void pick(shown[0].dish.id)
    }
  }

  return (
    <>
      <SheetHeader title={HOME_COPY.pickerTitle} start={{ text: COMMON_COPY.cancel, onTap: onClose }} />
      <IonContent>
        <div className="sheet-body picker-body">
          <SearchField
            ref={searchInput}
            query={query}
            placeholder={HOME_COPY.pickerSearchPlaceholder}
            onQueryChange={setQuery}
            onSubmit={doFirstRow}
          />
          {isNewName || shown.length > 0 ? (
            <ul className="panel picker-list">
              {isNewName && (
                <li>
                  <button type="button" className="picker-row picker-create" onClick={() => void create(typedName)}>
                    <span className="picker-plus">
                      <PlusIcon />
                    </span>
                    <span className="picker-name">{HOME_COPY.createDish(typedName)}</span>
                  </button>
                </li>
              )}
              {shown.map(({ dish }) => (
                <li key={dish.id}>
                  <button type="button" className="picker-row" onClick={() => void pick(dish.id)}>
                    <span className="picker-name">
                      {dish.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-note">{HOME_COPY.pickerNoDishes}</p>
          )}
        </div>
      </IonContent>
    </>
  )
}
