import { useState } from 'react'
import { ChoiceGroup } from '../../components/ChoiceGroup'
import { COMMON_COPY, VERDICT_WORDS } from '../../copy/common'
import { type Cook, VERDICTS, type Verdict } from '../../domain/types'
import { NextTimeField } from './NextTimeField'
import type { SaveCook } from './useCookSave'

type OutcomePanelProps = {
  cook: Cook
  save: SaveCook
}

export function OutcomePanel({ cook, save }: OutcomePanelProps) {
  const [verdict, setVerdict] = useState(cook.verdict)

  function choose(chosen: Verdict | undefined) {
    setVerdict(chosen)
    save({ verdict: chosen })
  }

  return (
    <section className="panel cook-moment">
      <h2 className="cook-moment-label">{COMMON_COPY.verdict}</h2>
      <ChoiceGroup
        className="cook-verdicts"
        label={COMMON_COPY.verdict}
        choices={VERDICTS}
        chosen={verdict}
        labelOf={(choice) => VERDICT_WORDS[choice]}
        tapAgainClears
        onChoose={choose}
      />
      <NextTimeField savedNote={cook.nextTime} onSave={(nextTime) => save({ nextTime })} />
    </section>
  )
}
