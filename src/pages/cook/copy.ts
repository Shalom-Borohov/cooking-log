export const COOK_COPY = {
  saved: 'נשמר',
  date: 'תאריך',
  deletedCook: 'הבישול הזה נמחק.',
  methodPlaceholder: 'מה עשיתי הפעם?',
  nextTimePlaceholder: 'מה לשנות בפעם הבאה?',
  lastNote: 'ההערה מהפעם הקודמת',
  replacePhoto: 'החלפת התמונה',
  deleteCook: 'מחיקת הבישול',
  deleteMessage: 'הבישול יימחק מהטלפון.',
  deleteWithPhotoMessage: 'הבישול והתמונה שלו יימחקו מהטלפון.',
  today: (date: string) => `היום, ${date}`,
  yesterday: (date: string) => `אתמול, ${date}`,
} as const
