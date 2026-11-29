import Dexie, { type EntityTable } from 'dexie'
import type { Cook, Dish, StoredPhoto } from '../domain/types'

const DB_NAME = 'cooking-log'

class CookingLogDb extends Dexie {
  declare dishes: EntityTable<Dish, 'id'>
  declare cooks: EntityTable<Cook, 'id'>
  declare photos: EntityTable<StoredPhoto, 'id'>
  declare thumbnails: EntityTable<StoredPhoto, 'id'>

  constructor() {
    super(DB_NAME)
    this.version(1).stores({
      dishes: 'id',
      cooks: 'id, dishId',
      photos: 'id',
      thumbnails: 'id',
    })
  }
}

export const db = new CookingLogDb()

export const allTables = () => [db.dishes, db.cooks, db.photos, db.thumbnails]
