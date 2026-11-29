import { beforeEach, describe, expect, it } from 'vitest'
import { startCook, deleteCook, setCookPhoto, updateCook } from '../../src/data/cooksRepo'
import { db } from '../../src/data/db'
import { createDish, deleteDish, renameDish, setSourcePhoto, setSourceText } from '../../src/data/dishesRepo'
import { DuplicateNameError } from '../../src/data/errors'
import { resetDb } from '../helpers/db'
import { fakeShrunkPhoto } from '../helpers/photo'
import { CREATED_AT } from '../helpers/records'

const TODAY = '2026-11-28'

beforeEach(resetDb)

describe('dishes', () => {
  it('trims the name and refuses a second dish with the same name', async () => {
    const dishId = await createDish("  מג'דרה ", CREATED_AT)

    expect((await db.dishes.get(dishId))?.name).toBe("מג'דרה")
    await expect(createDish("מג'דרה", CREATED_AT)).rejects.toBeInstanceOf(DuplicateNameError)
  })

  it('renames a dish, keeping its cooks, unless the new name is taken', async () => {
    const dishId = await createDish('אורז', CREATED_AT)
    const otherId = await createDish('פסטה', CREATED_AT)

    await startCook(dishId, TODAY, CREATED_AT)
    await renameDish(dishId, 'אורז עם שעועית')

    expect((await db.dishes.get(dishId))?.name).toBe('אורז עם שעועית')
    expect(await db.cooks.where({ dishId }).count()).toBe(1)
    await expect(renameDish(otherId, 'אורז עם שעועית')).rejects.toBeInstanceOf(DuplicateNameError)
  })

  it('keeps the recipe source on the dish', async () => {
    const dishId = await createDish('שקשוקה', CREATED_AT)

    await setSourceText(dishId, '  https://example.com/shakshuka ')
    await setSourcePhoto(dishId, fakeShrunkPhoto())

    const stored = await db.dishes.get(dishId)

    expect(stored?.sourceText).toBe('https://example.com/shakshuka')
    expect(await db.photos.get(stored?.sourcePhotoId ?? '')).toBeDefined()
  })

  it('deletes a dish with its cooks and every photo', async () => {
    const dishId = await createDish('עוף בתנור', CREATED_AT)
    const cookId = await startCook(dishId, TODAY, CREATED_AT)

    await setCookPhoto(cookId, fakeShrunkPhoto())
    await setSourcePhoto(dishId, fakeShrunkPhoto())
    await deleteDish(dishId)

    expect(await db.dishes.count()).toBe(0)
    expect(await db.cooks.count()).toBe(0)
    expect(await db.photos.count()).toBe(0)
    expect(await db.thumbnails.count()).toBe(0)
  })
})

describe('cooks', () => {
  it("starts a cook dated today, and reopens today's cook while it is still empty", async () => {
    const dishId = await createDish("מג'דרה", CREATED_AT)
    const first = await startCook(dishId, TODAY, CREATED_AT)
    const again = await startCook(dishId, TODAY, CREATED_AT + 1)

    expect(again).toBe(first)
    expect((await db.cooks.get(first))?.day).toBe(TODAY)

    await updateCook(first, { method: 'חצי כפית כמון' })

    expect(await startCook(dishId, TODAY, CREATED_AT + 2)).not.toBe(first)
  })

  it('trims what is written and clears a field written empty', async () => {
    const dishId = await createDish("מג'דרה", CREATED_AT)
    const cookId = await startCook(dishId, TODAY, CREATED_AT)

    await updateCook(cookId, { nextTime: ' פחות כמון ', verdict: 'tasty' })
    await updateCook(cookId, { method: '   ' })

    expect(await db.cooks.get(cookId)).toMatchObject({ nextTime: 'פחות כמון', verdict: 'tasty', method: undefined })

    await updateCook(cookId, { verdict: undefined })

    expect((await db.cooks.get(cookId))?.verdict).toBeUndefined()
  })

  it('replaces a photo and deletes the old one', async () => {
    const dishId = await createDish("מג'דרה", CREATED_AT)
    const cookId = await startCook(dishId, TODAY, CREATED_AT)

    await setCookPhoto(cookId, fakeShrunkPhoto())
    await setCookPhoto(cookId, fakeShrunkPhoto())

    expect(await db.photos.count()).toBe(1)
  })

  it('deletes a cook with its photo and leaves the dish', async () => {
    const dishId = await createDish("מג'דרה", CREATED_AT)
    const cookId = await startCook(dishId, TODAY, CREATED_AT)

    await setCookPhoto(cookId, fakeShrunkPhoto())
    await deleteCook(cookId)

    expect(await db.cooks.count()).toBe(0)
    expect(await db.photos.count()).toBe(0)
    expect(await db.dishes.count()).toBe(1)
  })
})
