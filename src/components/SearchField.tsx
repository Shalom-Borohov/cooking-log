import { type KeyboardEvent, type MouseEvent, type RefObject, useRef } from 'react'
import { COMMON_COPY } from '../copy/common'
import { ClearIcon, SearchIcon } from './icons'
import { isSubmittingReturn, SUBMIT_ENTER_KEY_HINT } from './returnKey'
import './SearchField.css'

export const EMPTY_QUERY = ''

type SearchFieldProps = {
  query: string
  placeholder: string
  onQueryChange: (query: string) => void
  onSubmit?: () => void
  ref?: RefObject<HTMLInputElement | null>
}

export function SearchField({ query, placeholder, onQueryChange, onSubmit, ref }: SearchFieldProps) {
  const ownInput = useRef<HTMLInputElement>(null)
  const input = ref ?? ownInput

  function clear(event: MouseEvent<HTMLButtonElement>) {
    const isReachedFromKeyboard = document.activeElement === event.currentTarget

    onQueryChange(EMPTY_QUERY)

    if (isReachedFromKeyboard) {
      input.current?.focus({ preventScroll: true })
    }
  }

  function submitOnEnter(event: KeyboardEvent<HTMLInputElement>) {
    if (!onSubmit || !isSubmittingReturn(event.nativeEvent)) {
      return
    }

    event.preventDefault()
    onSubmit()
  }

  return (
    <div className="search-field">
      <label className="search-field-label">
        <SearchIcon />
        <input
          ref={input}
          type="search"
          dir="auto"
          enterKeyHint={onSubmit ? SUBMIT_ENTER_KEY_HINT : 'search'}
          aria-label={placeholder}
          placeholder={placeholder}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={submitOnEnter}
        />
      </label>
      {query !== EMPTY_QUERY && (
        <button
          type="button"
          className="round-button"
          aria-label={COMMON_COPY.clear}
          onPointerDown={(event) => event.preventDefault()}
          onClick={clear}
        >
          <ClearIcon />
        </button>
      )}
    </div>
  )
}
