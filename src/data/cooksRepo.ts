import { parse } from 'valibot'
import { reusableTodayCook } from '../domain/cookOrder'
import { type Cook, cookSchema, type ShrunkPhoto } from '../domain/types'
import { db } from './db'
import { storedDish } from './dishesRepo'
import { existing } from './errors'
import { deletePhoto, photoTables, storePhoto } from './photosRepo'

const COOK = 'cook'

export type CookChanges = Partial<Pick<Cook, 'day' | 'method' | 'verdict' | 'nextTime'>>

const storedCook = async (cookId: string) => existing(await db.cooks.get(cookId), COOK, cookId)

const saveCook = (cook: Cook) => db.cooks.put(parse(cookSchema, cook))

export const startCook = (dishId: string, today: string, now: number) =>
  db.transaction('rw', [db.dishes, db.cooks], async () => {
    await storedDish(dishId)

    const reusable = reusableTodayCook(await db.cooks.where({ dishId }).toArray(), today)

    if (reusable) {
      return reusable.id
    }

    const cook = parse(cookSchema, { id: crypto.randomUUID(), dishId, day: today, createdAt: now })

    await db.cooks.add(cook)

    return cook.id
  })

export const updateCook = (cookId: string, changes: CookChanges) =>
  db.transaction('rw', db.cooks, async () => {
    await saveCook({ ...(await storedCook(cookId)), ...changes })
  })

const replaceCookPhoto = (cookId: string, photo?: ShrunkPhoto) =>
  db.transaction('rw', [db.cooks, ...photoTables()], async () => {
    const cook = await storedCook(cookId)

    await saveCook({ ...cook, photoId: photo && (await storePhoto(photo)) })
    await deletePhoto(cook.photoId)
  })

export const setCookPhoto = (cookId: string, photo: ShrunkPhoto) => replaceCookPhoto(cookId, photo)

export const removeCookPhoto = (cookId: string) => replaceCookPhoto(cookId)

export const deleteCook = (cookId: string) =>
  db.transaction('rw', [db.cooks, ...photoTables()], async () => {
    const cook = await storedCook(cookId)

    await db.cooks.delete(cookId)
    await deletePhoto(cook.photoId)
  })
