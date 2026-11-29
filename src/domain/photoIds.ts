import type { Records } from './types'

export const photoIdsOf = ({ dishes, cooks }: Records) =>
  [...dishes.map(({ sourcePhotoId }) => sourcePhotoId), ...cooks.map(({ photoId }) => photoId)].filter(
    (photoId) => photoId !== undefined,
  )
