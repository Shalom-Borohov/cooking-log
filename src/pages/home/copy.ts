import { isolate } from '../../copy/bidi'
import { COMMON_COPY, SINGLE } from '../../copy/common'
import { joinParts } from '../../copy/joinParts'

const NONE_WAITING = 0

export const HOME_COPY = {
  waitingCount: (count: number) => (count === SINGLE ? 'הערה אחת מחכה' : `${count} הערות מחכות`),
  counts: (dishes: number, waiting: number) =>
    joinParts([COMMON_COPY.dishCount(dishes), waiting === NONE_WAITING ? undefined : HOME_COPY.waitingCount(waiting)]),
  noCooks: 'עוד אין בישולים',
  searchPlaceholder: 'חיפוש תבשיל',
  noDishes: 'עוד אין כאן תבשילים. בישול ראשון מתחיל בכפתור למטה.',
  noMatch: 'אין תבשיל בשם הזה',
  pickerTitle: COMMON_COPY.newCook,
  pickerSearchPlaceholder: COMMON_COPY.dishName,
  pickerNoDishes: 'עוד אין תבשילים. אפשר להקליד שם של תבשיל חדש.',
  createDish: (name: string) => `הוספת „${isolate(name)}“`,
} as const
