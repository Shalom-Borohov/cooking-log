import { afterEach, beforeEach } from 'vitest'
import type { ShrunkPhoto } from '../../src/domain/types'

export const shrunkPhoto = (photo: ArrayBuffer, thumbnail: ArrayBuffer): ShrunkPhoto => ({ photo, thumbnail })

const SHRUNK_PHOTO_BYTES = [1, 2, 3]

export const fakeShrunkPhoto = () => shrunkPhoto(new Uint8Array(SHRUNK_PHOTO_BYTES).buffer, new Uint8Array([4]).buffer)

export const PHOTO_URL = 'blob:item-photo'

const ORIGINAL_CREATE = URL.createObjectURL

const ORIGINAL_REVOKE = URL.revokeObjectURL

export function stubObjectUrls() {
  beforeEach(() => {
    URL.createObjectURL = () => PHOTO_URL
    URL.revokeObjectURL = () => {}
  })

  afterEach(() => {
    URL.createObjectURL = ORIGINAL_CREATE
    URL.revokeObjectURL = ORIGINAL_REVOKE
  })
}

const RECORDED_URL_PREFIX = 'blob:recorded-'

const bytesOf = async (blob: Blob) => [...new Uint8Array(await blob.arrayBuffer())]

export function recordObjectUrls() {
  const bytesByUrl = new Map<string, Promise<number[]>>()

  beforeEach(() => {
    URL.createObjectURL = (blob: Blob) => {
      const url = `${RECORDED_URL_PREFIX}${bytesByUrl.size}`

      bytesByUrl.set(url, bytesOf(blob))

      return url
    }
    URL.revokeObjectURL = () => {}
  })

  afterEach(() => {
    URL.createObjectURL = ORIGINAL_CREATE
    URL.revokeObjectURL = ORIGINAL_REVOKE
    bytesByUrl.clear()
  })

  return bytesByUrl
}

export const cameraPhoto =() => new File([new Uint8Array([9, 9, 9])], 'IMG_0001.jpg', { type: 'image/jpeg' })
