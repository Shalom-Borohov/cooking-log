import { strFromU8, strToU8, unzipSync, Zip, ZipDeflate, ZipPassThrough } from 'fflate'
import { array, type InferOutput, literal, number, object, parse, parseJson, pipe, string } from 'valibot'
import { photoIdsOf } from '../domain/photoIds'
import { cookSchema, dishSchema, isStoredPhoto, type StoredPhoto } from '../domain/types'
import { allTables, db } from './db'
import { revokePhotoUrls } from './photoUrls'
import { readRawStoredData } from './rawStoredData'

const BACKUP_VERSION = 1

const DATA_FILE = 'data.json'

const ZIP_LEVEL = 6

const PHOTO_FOLDER = 'photos/'

const THUMBNAIL_FOLDER = 'thumbnails/'

const PHOTO_EXTENSION = '.jpg'

const MEGABYTE = 1024 * 1024

const MAX_ENTRY_BYTES = 50 * MEGABYTE

const MAX_UNPACKED_BYTES = 1024 * MEGABYTE

export const MAX_BACKUP_FILE_BYTES = 1024 * MEGABYTE

const photoPath = (photoId: string) => `${PHOTO_FOLDER}${photoId}${PHOTO_EXTENSION}`

const thumbnailPath = (photoId: string) => `${THUMBNAIL_FOLDER}${photoId}${PHOTO_EXTENSION}`

const backupFileSchema = pipe(
  string(),
  parseJson(),
  object({
    version: literal(BACKUP_VERSION),
    exportedAt: number(),
    dishes: array(dishSchema),
    cooks: array(cookSchema),
  }),
)

type BackupFile = InferOutput<typeof backupFileSchema>

export type ParsedBackup = BackupFile & {
  photos: StoredPhoto[]
  thumbnails: StoredPhoto[]
}

function zipWriter() {
  const chunks: Uint8Array<ArrayBuffer>[] = []

  const zip = new Zip((error, chunk) => {
    if (error) {
      throw error
    }

    chunks.push(chunk)
  })

  function addStored(path: string, bytes: ArrayBuffer) {
    const entry = new ZipPassThrough(path)

    zip.add(entry)
    entry.push(new Uint8Array(bytes), true)
  }

  function addDeflated(path: string, bytes: Uint8Array<ArrayBuffer>) {
    const entry = new ZipDeflate(path, { level: ZIP_LEVEL })

    zip.add(entry)
    entry.push(bytes, true)
  }

  function finish() {
    zip.end()

    return chunks
  }

  return { addStored, addDeflated, finish }
}

type StoredRecords = Record<keyof Omit<BackupFile, 'version' | 'exportedAt'>, unknown[]>

function zipBackup(now: number, records: StoredRecords, photos: StoredPhoto[], thumbnails: StoredPhoto[]) {
  const writer = zipWriter()

  writer.addDeflated(DATA_FILE, strToU8(JSON.stringify({ version: BACKUP_VERSION, exportedAt: now, ...records })))
  photos.forEach(({ id, bytes }) => writer.addStored(photoPath(id), bytes))
  thumbnails.forEach(({ id, bytes }) => writer.addStored(thumbnailPath(id), bytes))

  return writer.finish()
}

export const exportBackup = (now: number) =>
  db.transaction('r', allTables(), async () => {
    const [dishes, cooks, photos, thumbnails] = await Promise.all([
      db.dishes.toArray(),
      db.cooks.toArray(),
      db.photos.toArray(),
      db.thumbnails.toArray(),
    ])

    return zipBackup(now, { dishes, cooks }, photos, thumbnails)
  })

async function exportRawBackup(now: number) {
  const { records, photos, thumbnails } = await readRawStoredData()

  return zipBackup(now, records, photos.filter(isStoredPhoto), thumbnails.filter(isStoredPhoto))
}

export const exportStoredData = (now: number) => (db.hasFailed() ? exportRawBackup(now) : exportBackup(now))

class NotABackupError extends Error {
  constructor() {
    super(`the file has no ${DATA_FILE}`)
    this.name = 'NotABackupError'
  }
}

function sizeCappedUnpacker(archive: Uint8Array) {
  let unpackedBytes = 0

  const fitsTheCaps = (originalSize: number) =>
    originalSize <= MAX_ENTRY_BYTES && unpackedBytes + originalSize <= MAX_UNPACKED_BYTES

  return (wantedPaths: Set<string>) =>
    unzipSync(archive, {
      filter: ({ name, originalSize }) => {
        const isUnpacked = wantedPaths.has(name) && fitsTheCaps(originalSize)

        if (isUnpacked) {
          unpackedBytes += originalSize
        }

        return isUnpacked
      },
    })
}

export function parseBackup(archive: Uint8Array): ParsedBackup {
  const unpack = sizeCappedUnpacker(archive)
  const dataFile = unpack(new Set([DATA_FILE]))[DATA_FILE]

  if (!dataFile) {
    throw new NotABackupError()
  }

  const backupFile = parse(backupFileSchema, strFromU8(dataFile))
  const photoIds = photoIdsOf(backupFile)
  const files = unpack(new Set(photoIds.flatMap((photoId) => [photoPath(photoId), thumbnailPath(photoId)])))

  const photoFiles = photoIds.flatMap((photoId) => {
    const photoFile = files[photoPath(photoId)]

    return photoFile ? [{ photoId, photoFile, thumbnailFile: files[thumbnailPath(photoId)] ?? photoFile }] : []
  })

  return {
    ...backupFile,
    photos: photoFiles.map(({ photoId, photoFile }) => ({ id: photoId, bytes: photoFile.buffer })),
    thumbnails: photoFiles.map(({ photoId, thumbnailFile }) => ({ id: photoId, bytes: thumbnailFile.buffer })),
  }
}

export const restoreBackup = (backup: ParsedBackup) =>
  db.transaction('rw', allTables(), async () => {
    revokePhotoUrls(await db.photos.toCollection().primaryKeys())
    await Promise.all(allTables().map((table) => table.clear()))
    await Promise.all([
      db.dishes.bulkAdd(backup.dishes),
      db.cooks.bulkAdd(backup.cooks),
      db.photos.bulkAdd(backup.photos),
      db.thumbnails.bulkAdd(backup.thumbnails),
    ])
  })
