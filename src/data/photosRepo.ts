import type { ShrunkPhoto } from '../domain/types'
import { db } from './db'
import { type PhotoKind, revokePhotoUrls } from './photoUrls'

const photoTable = (kind: PhotoKind) => (kind === 'photo' ? db.photos : db.thumbnails)

export const storedPhotoBytes = async (photoId: string, kind: PhotoKind) => (await photoTable(kind).get(photoId))?.bytes

export async function storePhoto({ photo: photoBytes, thumbnail: thumbnailBytes }: ShrunkPhoto) {
  const photoId = crypto.randomUUID()

  await Promise.all([
    db.photos.add({ id: photoId, bytes: photoBytes }),
    db.thumbnails.add({ id: photoId, bytes: thumbnailBytes }),
  ])

  return photoId
}

export async function deletePhotos(photoIds: string[]) {
  await Promise.all([db.photos.bulkDelete(photoIds), db.thumbnails.bulkDelete(photoIds)])
  revokePhotoUrls(photoIds)
}

export async function deletePhoto(photoId: string | undefined) {
  if (photoId !== undefined) {
    await deletePhotos([photoId])
  }
}

export const photoTables = () => [db.photos, db.thumbnails]
