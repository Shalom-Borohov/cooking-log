import { useIonRouter } from '@ionic/react'
import { cookNumber, numberedNewestFirst } from '../../domain/cookOrder'
import type { Cook, Dish } from '../../domain/types'
import { waitingNote } from '../../domain/waitingNote'
import { cookPath } from '../../navigation/paths'
import { DISH_COPY } from './copy'
import { EarlierCooks } from './EarlierCooks'
import { LastCookPanel } from './LastCookPanel'
import { NotePanel } from './NotePanel'

type DishCooksProps = {
  dish: Dish
  cooks: Cook[]
  today: string
}

export function DishCooks({ dish, cooks, today }: DishCooksProps) {
  const router = useIonRouter()
  const [lastCook, ...earlierCooks] = numberedNewestFirst(cooks)
  const note = waitingNote(cooks)
  const openCook = (cookId: string) => router.push(cookPath(dish.id, cookId))

  if (!lastCook) {
    return <p className="empty-note">{DISH_COPY.noCooks}</p>
  }

  return (
    <div className="dish-stack">
      {note && <NotePanel note={note} cookNumber={cookNumber(cooks, note.cookId)} />}
      <LastCookPanel
        lastCook={lastCook}
        dishName={dish.name}
        today={today}
        onOpen={() => openCook(lastCook.cook.id)}
      />
      {earlierCooks.length > 0 && <EarlierCooks cooks={earlierCooks} today={today} onOpen={openCook} />}
    </div>
  )
}
