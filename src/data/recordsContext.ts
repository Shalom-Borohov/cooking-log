import { createContext } from 'react'
import type { Records } from '../domain/types'
import { db } from './db'

export const RecordsContext = createContext<Records | undefined>(undefined)

export const readDishes = () => db.dishes.toArray()

export const readCooks = () => db.cooks.toArray()

export async function allRecords(): Promise<Records> {
  const [dishes, cooks] = await Promise.all([readDishes(), readCooks()])

  return { dishes, cooks }
}
