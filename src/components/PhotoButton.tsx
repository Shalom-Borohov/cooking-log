import type { ChangeEvent } from 'react'
import { COMMON_COPY } from '../copy/common'
import { CameraIcon } from './icons'
import './PhotoButton.css'
import { takePickedFile } from './takePickedFile'

type PhotoButtonProps = {
  hasPhoto: boolean
  onPick: (file: File) => void
}

const IMAGES_ONLY = 'image/*'

const BUTTON_ICON_SIZE = 18

export function PhotoButton({ hasPhoto, onPick }: PhotoButtonProps) {
  function pickFirst(event: ChangeEvent<HTMLInputElement>) {
    const file = takePickedFile(event.currentTarget)

    if (file) {
      onPick(file)
    }
  }

  return (
    <label className="quiet-button photo-button">
      <input className="visually-hidden" type="file" accept={IMAGES_ONLY} onChange={pickFirst} />
      <CameraIcon size={BUTTON_ICON_SIZE} />
      <span>{hasPhoto ? COMMON_COPY.replacePhoto : COMMON_COPY.photo}</span>
    </label>
  )
}
