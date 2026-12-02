import type { Verdict } from '../domain/types'
import { isolate } from './bidi'

export const SINGLE = 1

export const VERDICT_WORDS: Record<Verdict, string> = {
  perfect: 'מושלם',
  tasty: 'טעים',
  fine: 'בסדר',
  weak: 'לא משהו',
  never: 'לא להכין שוב',
}

export const COMMON_COPY = {
  appName: 'תבשילים',
  settings: 'הגדרות',
  back: 'חזרה',
  cancel: 'ביטול',
  close: 'סגירה',
  clear: 'ניקוי',
  save: 'שמירה',
  delete: 'מחיקה',
  done: 'סיום',
  more: 'עוד',
  actionFailed: 'הפעולה לא הצליחה',
  separator: ' · ',
  newCook: 'בישול חדש',
  nextTime: 'בפעם הבאה',
  method: 'איך הכנתי',
  verdict: 'איך יצא?',
  recipeSource: 'מקור המתכון',
  recipeSourceField: 'קישור או כמה מילים',
  openLink: 'פתיחת הקישור',
  dishName: 'שם התבשיל',
  duplicateName: 'כבר יש תבשיל בשם הזה',
  photo: 'תמונה',
  takePhoto: 'צילום',
  choosePhoto: 'מהגלריה',
  showPhoto: 'הצגת התמונה',
  removePhoto: 'הסרת התמונה',
  removePhotoQuestion: 'להסיר את התמונה?',
  removePhotoMessage: 'התמונה תימחק מהטלפון.',
  exportBackup: 'ייצוא גיבוי',
  backupReady: 'הגיבוי מוכן לשיתוף.',
  share: 'שיתוף',
  cookNumber: (number: number) => `בישול ${number}`,
  photoOf: (name: string) => `התמונה של ${isolate(name)}`,
  deleteQuestion: (name: string) => `למחוק את ${isolate(name)}?`,
  dishCount: (count: number) => (count === SINGLE ? 'תבשיל אחד' : `${count} תבשילים`),
  cookCount: (count: number) => (count === SINGLE ? 'בישול אחד' : `${count} בישולים`),
  photoCount: (count: number) => (count === SINGLE ? 'תמונה אחת' : `${count} תמונות`),
} as const
