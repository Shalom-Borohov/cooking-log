import { VERDICT_WORDS } from '../copy/common'
import type { Verdict } from '../domain/types'
import './VerdictWord.css'

export function VerdictWord({ verdict }: { verdict: Verdict }) {
  return <span className="verdict-word">{VERDICT_WORDS[verdict]}</span>
}
