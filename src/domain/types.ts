import {
  custom,
  type InferOutput,
  is,
  minLength,
  number,
  object,
  optional,
  picklist,
  pipe,
  regex,
  string,
  transform,
  trim,
} from 'valibot'

const MINIMUM_NAME_LENGTH = 1

const DAY_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const VERDICTS = ['perfect', 'tasty', 'fine', 'weak', 'never'] as const

export type Verdict = (typeof VERDICTS)[number]

const nameSchema = pipe(string(), trim(), minLength(MINIMUM_NAME_LENGTH))

export const isName = (text: string) => is(nameSchema, text)

const optionalTextSchema = optional(
  pipe(
    string(),
    trim(),
    transform((text) => text || undefined),
  ),
)

const dayDateSchema = pipe(string(), regex(DAY_DATE_PATTERN))

export const dishSchema = object({
  id: string(),
  name: nameSchema,
  createdAt: number(),
  sourceText: optionalTextSchema,
  sourcePhotoId: optional(string()),
})

export type Dish = InferOutput<typeof dishSchema>

export const cookSchema = object({
  id: string(),
  dishId: string(),
  day: dayDateSchema,
  createdAt: number(),
  method: optionalTextSchema,
  verdict: optional(picklist(VERDICTS)),
  nextTime: optionalTextSchema,
  photoId: optional(string()),
})

export type Cook = InferOutput<typeof cookSchema>

export type Records = {
  dishes: Dish[]
  cooks: Cook[]
}

const ARRAY_BUFFER_TAG = '[object ArrayBuffer]'

const isArrayBuffer = (bytes: unknown) => Object.prototype.toString.call(bytes) === ARRAY_BUFFER_TAG

const storedPhotoSchema = object({
  id: string(),
  bytes: custom<ArrayBuffer>(isArrayBuffer),
})

export type StoredPhoto = InferOutput<typeof storedPhotoSchema>

export const isStoredPhoto = (row: unknown): row is StoredPhoto => is(storedPhotoSchema, row)

export type ShrunkPhoto = {
  photo: ArrayBuffer
  thumbnail: ArrayBuffer
}
