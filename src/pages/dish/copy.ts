import { COMMON_COPY } from '../../copy/common'
import { dayAndMonthName } from '../../copy/formats'
import { joinParts } from '../../copy/joinParts'

export const DISH_COPY = {
  rename: 'שינוי שם',
  deleteDish: 'מחיקת התבשיל',
  deleteMessage: 'כל הבישולים שלו והתמונות שלהם יימחקו מהטלפון.',
  lastCook: 'הבישול האחרון',
  earlierCooks: 'בישולים קודמים',
  noMethod: 'עוד לא נכתב איך הכנת',
  noCooks: 'עוד אין בישולים לתבשיל הזה.',
  deleted: 'התבשיל הזה נמחק.',
  meta: (cookCount: number, newestDay: string, today: string) =>
    joinParts([COMMON_COPY.cookCount(cookCount), `האחרון ב־${dayAndMonthName(newestDay, today)}`]),
  cookTitle: (number: number, day: string, today: string) =>
    joinParts([COMMON_COPY.cookNumber(number), dayAndMonthName(day, today)]),
  writtenAfter: (number: number) => `נכתב אחרי ${COMMON_COPY.cookNumber(number)}`,
} as const
