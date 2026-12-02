import { useRef, useState } from 'react'
import { SheetModal } from '../../components/SheetModal'
import { useRecords } from '../../data/hooks'
import { HOME_COPY } from './copy'
import { PickerBody } from './PickerBody'
import './picker.css'

type DishPickerProps = {
  isOpen: boolean
  startingQuery: string
  onCookStarted: () => void
  onClose: () => void
}

export function DishPicker({ isOpen, startingQuery, onCookStarted, onClose }: DishPickerProps) {
  const records = useRecords()
  const searchInput = useRef<HTMLInputElement>(null)
  const [isBodyShown, setBodyShown] = useState(false)
  const [isPresented, setPresented] = useState(false)

  return (
    <SheetModal
      name={HOME_COPY.pickerTitle}
      className="dish-picker"
      isOpen={isOpen}
      keyboardClose={false}
      onWillPresent={() => setBodyShown(true)}
      onDidPresent={() => setPresented(true)}
      onWillDismiss={() => searchInput.current?.blur()}
      onDidDismiss={() => {
        setBodyShown(false)
        setPresented(false)
        onClose()
      }}
    >
      {isBodyShown && records && (
        <PickerBody
          records={records}
          startingQuery={startingQuery}
          isPresented={isPresented}
          searchInput={searchInput}
          onCookStarted={onCookStarted}
          onClose={onClose}
        />
      )}
    </SheetModal>
  )
}
