import type { Cook, Dish } from '../../src/domain/types'

export const CREATED_AT = 1_700_000_000_000

export const dish = (fields: Partial<Dish> & Pick<Dish, 'id' | 'name'>): Dish => ({
  createdAt: CREATED_AT,
  ...fields,
})

export const cook = (fields: Partial<Cook> & Pick<Cook, 'id' | 'dishId' | 'day'>): Cook => ({
  createdAt: CREATED_AT,
  ...fields,
})
