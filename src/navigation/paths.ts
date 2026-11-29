export const HOME_PATH = '/'

export const SETTINGS_PATH = '/settings'

const DISHES_PATH = '/dishes'

const COOKS_SEGMENT = 'cooks'

export const DISH_ROUTE = `${DISHES_PATH}/:dishId`

export const COOK_ROUTE = `${DISH_ROUTE}/${COOKS_SEGMENT}/:cookId`

export const dishPath = (dishId: string) => `${DISHES_PATH}/${dishId}`

export const cookPath = (dishId: string, cookId: string) => `${dishPath(dishId)}/${COOKS_SEGMENT}/${cookId}`
