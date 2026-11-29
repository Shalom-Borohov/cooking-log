import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { beforeEach, describe, expect, it } from 'vitest'
import { exportBackup, parseBackup, restoreBackup } from '../../src/data/backup'
import { setCookPhoto, startCook, updateCook } from '../../src/data/cooksRepo'
import { createDish, setSourcePhoto, setSourceText } from '../../src/data/dishesRepo'
import { storedPhotoBytes } from '../../src/data/photosRepo'
import { cachedPhotoUrl, storedPhotoUrl } from '../../src/data/photoUrls'
import { allRecords } from '../../src/data/recordsContext'
import { resetDb } from '../helpers/db'
import { shrunkPhoto, stubObjectUrls } from '../helpers/photo'

const NOW = new Date(2026, 10, 28, 10, 0).getTime()

const TODAY = '2026-11-28'

const RESULT_PHOTO = shrunkPhoto(new Uint8Array([255, 216, 1]).buffer, new Uint8Array([255, 216, 2]).buffer)

const RECIPE_PHOTO = shrunkPhoto(new Uint8Array([255, 216, 3]).buffer, new Uint8Array([255, 216, 4]).buffer)

const DATA_FILE = 'data.json'

const archiveOf = (data: object) => zipSync({ [DATA_FILE]: strToU8(JSON.stringify(data)) })

const PHOTO_FOLDER = 'photos/'

const photoPathOf = (photoId: string) => `${PHOTO_FOLDER}${photoId}.jpg`

const EXTRA_FILE = 'notes/extra.txt'

const CENTRAL_HEADER_SIGNATURE = 0x02014b50

const COMPRESSION_OFFSET = 10

const ORIGINAL_SIZE_OFFSET = 24

const NAME_LENGTH_OFFSET = 28

const NAME_OFFSET = 46

const UNSUPPORTED_COMPRESSION = 14

const OVERSIZED_BYTES = 60 * 1024 * 1024

function centralHeaderOf(archive: Uint8Array, name: string) {
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength)

  for (let offset = 0; offset + NAME_OFFSET < archive.length; offset += 1) {
    const nameStart = offset + NAME_OFFSET

    if (
      view.getUint32(offset, true) === CENTRAL_HEADER_SIGNATURE &&
      strFromU8(archive.subarray(nameStart, nameStart + view.getUint16(offset + NAME_LENGTH_OFFSET, true))) === name
    ) {
      return new DataView(archive.buffer, archive.byteOffset + offset)
    }
  }

  throw new Error(`no ${name} in the archive`)
}

const exportedArchive = async () => new Uint8Array(await new Blob(await exportBackup(NOW)).arrayBuffer())

async function seed() {
  const majadra = await createDish("מג'דרה", NOW)
  const cookId = await startCook(majadra, TODAY, NOW)

  await updateCook(cookId, { method: 'בצל 25 דקות', verdict: 'tasty', nextTime: 'פחות כמון' })
  await setCookPhoto(cookId, RESULT_PHOTO)
  await setSourceText(majadra, 'https://example.com/majadra')
  await setSourcePhoto(majadra, RECIPE_PHOTO)
  await startCook(await createDish('שקשוקה', NOW), '2026-11-21', NOW)
}

async function snapshotWithPhotos() {
  const records = await allRecords()

  const photoIds = [
    ...records.dishes.flatMap(({ sourcePhotoId }) => (sourcePhotoId ? [sourcePhotoId] : [])),
    ...records.cooks.flatMap(({ photoId }) => (photoId ? [photoId] : [])),
  ]

  const photos = await Promise.all(
    photoIds.map(async (photoId) => [await storedPhotoBytes(photoId, 'photo'), await storedPhotoBytes(photoId, 'thumbnail')]),
  )

  return { records, photos }
}

describe('backup', () => {
  beforeEach(resetDb)
  stubObjectUrls()

  it('survives a round trip through a zip: dishes, cooks, result photos and recipe photos', async () => {
    await seed()
    const before = await snapshotWithPhotos()
    const archive = await exportedArchive()

    await resetDb()
    await restoreBackup(parseBackup(archive))

    const after = await snapshotWithPhotos()

    expect(after).toEqual(before)
    expect(after.photos).toHaveLength(2)
  })

  it('replaces what is on the phone', async () => {
    await createDish('ישן', NOW)
    const archive = await exportedArchive()

    await createDish('חדש', NOW)
    await restoreBackup(parseBackup(archive))

    expect((await allRecords()).dishes.map(({ name }) => name)).toEqual(['ישן'])
  })

  it('lets go of the shown photos of what it replaces', async () => {
    const archive = await exportedArchive()
    const dishId = await createDish('חלב', NOW)

    await setCookPhoto(await startCook(dishId, TODAY, NOW), RESULT_PHOTO)

    const photoIds = (await allRecords()).cooks.flatMap(({ photoId }) => (photoId ? [photoId] : []))

    photoIds.forEach((photoId) => storedPhotoUrl(photoId, 'thumbnail', RESULT_PHOTO.thumbnail))
    await restoreBackup(parseBackup(archive))

    expect(photoIds.map((photoId) => cachedPhotoUrl(photoId, 'thumbnail'))).toEqual([undefined])
  })

  it('rejects a file that is not a backup, leaving the phone untouched', async () => {
    await createDish("מג'דרה", NOW)

    const notBackup = archiveOf({ version: 1, dishes: 'oops' })

    expect(() => parseBackup(notBackup)).toThrow()
    expect(() => parseBackup(new Uint8Array([1, 2, 3]))).toThrow()
    expect((await allRecords()).dishes.map(({ name }) => name)).toEqual(["מג'דרה"])
  })

  it('does not unpack a file that is not part of the backup', async () => {
    await seed()

    const archive = zipSync({ ...unzipSync(await exportedArchive()), [EXTRA_FILE]: strToU8('שלום') })

    centralHeaderOf(archive, EXTRA_FILE).setUint16(COMPRESSION_OFFSET, UNSUPPORTED_COMPRESSION, true)

    expect(parseBackup(archive).photos).toHaveLength(2)
  })

  it('skips a photo whose declared size is too large, and keeps the rest', async () => {
    await seed()

    const files = unzipSync(await exportedArchive())
    const archive = zipSync(files)
    const [oversizedPath] = Object.keys(files).filter((path) => path.startsWith(PHOTO_FOLDER))

    centralHeaderOf(archive, oversizedPath).setUint32(ORIGINAL_SIZE_OFFSET, OVERSIZED_BYTES, true)

    const backup = parseBackup(archive)

    expect(backup.dishes).toHaveLength(2)
    expect(backup.photos).toHaveLength(1)
    expect(backup.photos.map(({ id }) => photoPathOf(id))).not.toContain(oversizedPath)
  })
})
