export const normalizeText = (text: string) => text.trim().toLocaleLowerCase()

export const isSameName = (first: string, second: string) => normalizeText(first) === normalizeText(second)
