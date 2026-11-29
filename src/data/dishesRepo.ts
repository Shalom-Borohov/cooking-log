import { parse } from 'valibot'
import { photoIdsOf } from '../domain/photoIds'
import { isSameName } from '../domain/text'
import { type Dish, dishSchema, type ShrunkPhoto } from '../domain/types'
import { db } from './db'
import { DuplicateNameError, existing } from './errors'
import { deletePhoto, deletePhotos, photoTables, storePhoto } from './photosRepo'

const DISH = 'dish'

export const storedDish = async (dishId: string) => existing(await db.dishes.get(dishId), DISH, dishId)

async function ensureNameFree(name: string, exceptDishId?: string) {
  const clash = await db.dishes.filter((dish) => dish.id !== exceptDishId && isSameName(dish.name, name)).first()

  if (clash) {
    throw new DuplicateNameError(name.trim())
  }
}

const saveDish = (dish: Dish) => db.dishes.put(parse(dishSchema, dish))

export const createDish = (name: string, now: number) =>
  db.transaction('rw', db.dishes, async () => {
    await ensureNameFree(name)

    const dish = parse(dishSchema, { id: crypto.randomUUID(), name, createdAt: now })

    await db.dishes.add(dish)

    return dish.id
  })

export const renameDish = (dishId: string, name: string) =>
  db.transaction('rw', db.dishes, async () => {
    await ensureNameFree(name, dishId)
    await saveDish({ ...(await storedDish(dishId)), name })
  })

export const setSourceText = (dishId: string, sourceText: string) =>
  db.transaction('rw', db.dishes, async () => {
    await saveDish({ ...(await storedDish(dishId)), sourceText })
  })

const replaceSourcePhoto = (dishId: string, photo?: ShrunkPhoto) =>
  db.transaction('rw', [db.dishes, ...photoTables()], async () => {
    const dish = await storedDish(dishId)

    await saveDish({ ...dish, sourcePhotoId: photo && (await storePhoto(photo)) })
    await deletePhoto(dish.sourcePhotoId)
  })

export const setSourcePhoto = (dishId: string, photo: ShrunkPhoto) => replaceSourcePhoto(dishId, photo)

export const removeSourcePhoto = (dishId: string) => replaceSourcePhoto(dishId)

export const deleteDish = (dishId: string) =>
  db.transaction('rw', [db.dishes, db.cooks, ...photoTables()], async () => {
    const dish = await storedDish(dishId)
    const cooks = await db.cooks.where({ dishId }).toArray()

    await db.cooks.bulkDelete(cooks.map(({ id }) => id))
    await db.dishes.delete(dishId)
    await deletePhotos(photoIdsOf({ dishes: [dish], cooks }))
  })
