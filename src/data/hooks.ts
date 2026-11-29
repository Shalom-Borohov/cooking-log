import { useLiveQuery } from 'dexie-react-hooks'
import { useContext } from 'react'
import type { PhotoKind } from './photoUrls'
import { storedPhotoBytes } from './photosRepo'
import { RecordsContext } from './recordsContext'

export function useRecords() {
  return useContext(RecordsContext)
}

const storedPhotoOf = async (photoId: string, kind: PhotoKind) => ({
  photoId,
  bytes: await storedPhotoBytes(photoId, kind),
})

export function useStoredPhoto(photoId: string | undefined, kind: PhotoKind) {
  const stored = useLiveQuery(() => (photoId ? storedPhotoOf(photoId, kind) : undefined), [photoId, kind])

  return stored && stored.photoId === photoId ? stored.bytes : undefined
}
