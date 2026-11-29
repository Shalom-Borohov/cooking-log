import { type CookChanges, startCook, updateCook } from '../../src/data/cooksRepo'
import { createDish } from '../../src/data/dishesRepo'
import { CREATED_AT } from './records'

type SeededCook = CookChanges & { day: string }

export async function seedDish(name: string, cooks: SeededCook[] = []) {
  const dishId = await createDish(name, CREATED_AT)
  const cookIds: string[] = []

  for (const [index, { day, ...changes }] of cooks.entries()) {
    const cookId = await startCook(dishId, day, CREATED_AT + index)

    await updateCook(cookId, { day, ...changes })
    cookIds.push(cookId)
  }

  return { dishId, cookIds }
}
