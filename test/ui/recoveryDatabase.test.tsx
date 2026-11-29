import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/data/db'
import { EXPORT_BUTTON, HOME_HASH, openAppAt, sharedArchive, silenceRenderErrors } from '../helpers/recovery'
import { stubShare } from '../helpers/share'

const STORED_VERSION_OF_FIRST_SCHEMA = 10

const STORE_NAMES = ['cooks', 'photos', 'thumbnails']

const dish = { id: 'dish-1', name: "מג'דרה", createdAt: 1, sourcePhotoId: 'photo-1' }

const dishWithoutName = { id: 'dish-2', createdAt: 2 }

const cook = { id: 'cook-1', dishId: 'dish-1', day: '2026-11-14', createdAt: 3, verdict: 'tasty' }

const photo = { id: 'photo-1', bytes: new Uint8Array([255, 216, 9]).buffer }

const thumbnail = { id: 'photo-1', bytes: new Uint8Array([255, 216, 10]).buffer }

const notAPhoto = { id: 'photo-2', bytes: 'not bytes' }

const DISH_ROWS = [dish, dishWithoutName]

const ROWS: Partial<Record<string, object[]>> = {
  cooks: [cook],
  photos: [photo, notAPhoto],
  thumbnails: [thumbnail],
}

function requestDone(request: IDBRequest | IDBOpenDBRequest) {
  return new Promise<void>((resolve, reject) => {
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

async function storeWithDishesKeyedDifferently() {
  const request = indexedDB.open(db.name, STORED_VERSION_OF_FIRST_SCHEMA)

  request.onupgradeneeded = () => {
    const dishStore = request.result.createObjectStore('dishes', { autoIncrement: true })

    DISH_ROWS.forEach((row) => dishStore.add(row))

    for (const storeName of STORE_NAMES) {
      const store = request.result.createObjectStore(storeName, { keyPath: 'id' })

      for (const row of ROWS[storeName] ?? []) {
        store.add(row)
      }
    }
  }

  await requestDone(request)
  request.result.close()
}

describe('a database the app cannot upgrade', () => {
  silenceRenderErrors()

  beforeEach(async () => {
    db.close()
    await requestDone(indexedDB.deleteDatabase(db.name))
    await storeWithDishesKeyedDifferently()
  })

  it('shows the recovery screen', async () => {
    expect(await openAppAt(HOME_HASH)).toBeVisible()
  })

  it('exports every stored row as it is, read straight from the phone', async () => {
    const share = stubShare()

    await openAppAt(HOME_HASH)
    fireEvent.click(screen.getByRole('button', { name: EXPORT_BUTTON }))

    const { data, files } = await sharedArchive(share)

    expect(data.dishes).toEqual(DISH_ROWS)
    expect(data.cooks).toEqual([cook])
    expect([...files['photos/photo-1.jpg']]).toEqual([255, 216, 9])
    expect([...files['thumbnails/photo-1.jpg']]).toEqual([255, 216, 10])
    expect(files['photos/photo-2.jpg']).toBeUndefined()
  })

  it('leaves the database at the version on the phone', async () => {
    const share = stubShare()

    await openAppAt(HOME_HASH)
    fireEvent.click(screen.getByRole('button', { name: EXPORT_BUTTON }))
    await sharedArchive(share)

    const request = indexedDB.open(db.name)

    await requestDone(request)
    expect(request.result.version).toBe(STORED_VERSION_OF_FIRST_SCHEMA)
    request.result.close()
  })
})
