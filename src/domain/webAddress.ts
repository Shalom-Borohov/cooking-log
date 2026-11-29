const WEB_ADDRESS_PATTERN = /(?:https?:\/\/|www\.)[^\s]+/i

const SCHEME_PATTERN = /^https?:\/\//i

const DEFAULT_SCHEME = 'https://'

const TRAILING_PUNCTUATION_PATTERN = /[.,!?;:'"״׳׃“”‘’«»‎‏‪-‮⁦-⁩]+$/u

const OPENING_BRACKET = '('

const CLOSING_BRACKET = ')'

const countOf = (text: string, character: string) => text.split(character).length - 1

const hasUnmatchedClosingBracket = (address: string) =>
  address.endsWith(CLOSING_BRACKET) && countOf(address, CLOSING_BRACKET) > countOf(address, OPENING_BRACKET)

function withoutTrailingPunctuation(address: string): string {
  const trimmed = address.replace(TRAILING_PUNCTUATION_PATTERN, '')

  return hasUnmatchedClosingBracket(trimmed)
    ? withoutTrailingPunctuation(trimmed.slice(0, -CLOSING_BRACKET.length))
    : trimmed
}

export function webAddressOf(text: string | undefined) {
  const [found] = text?.match(WEB_ADDRESS_PATTERN) ?? []

  if (found === undefined) {
    return undefined
  }

  const address = withoutTrailingPunctuation(found)

  return SCHEME_PATTERN.test(address) ? address : `${DEFAULT_SCHEME}${address}`
}
