import { IonContent, IonPage } from '@ionic/react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { RecipeSourceSheet } from '../../components/RecipeSourceSheet'
import { useRecordGone } from '../../components/useRecordGone'
import { useToday } from '../../components/useToday'
import { useRecords } from '../../data/hooks'
import { cooksOfDish } from '../../domain/cookOrder'
import type { Cook, Dish } from '../../domain/types'
import { DISH_COPY } from './copy'
import { DishCooks } from './DishCooks'
import { DishHeader } from './DishHeader'
import './dish.css'
import { NewCookButton } from './NewCookButton'
import { useDishMenu } from './useDishMenu'

function DishView({ dish, cooks }: { dish: Dish; cooks: Cook[] }) {
  const today = useToday()
  const newest = cooks.at(-1)

  return (
    <>
      <IonContent>
        <div className="page-body has-floating-button">
          <h1 className="page-title">
            {dish.name}
          </h1>
          {newest && <p className="page-meta">{DISH_COPY.meta(cooks.length, newest.day, today)}</p>}
          <DishCooks dish={dish} cooks={cooks} today={today} />
        </div>
      </IonContent>
      <NewCookButton dishId={dish.id} />
    </>
  )
}

export function DishPage() {
  const { dishId } = useParams()
  const records = useRecords()
  const [isSourceOpen, setSourceOpen] = useState(false)
  const openMenu = useDishMenu(() => setSourceOpen(true))
  const dish = records?.dishes.find(({ id }) => id === dishId)
  const isGone = useRecordGone(dish !== undefined, records !== undefined)

  return (
    <IonPage>
      <DishHeader onMore={dish && (() => openMenu(dish))} />
      {records && dish ? (
        <>
          <DishView dish={dish} cooks={cooksOfDish(records.cooks, dish.id)} />
          <RecipeSourceSheet dish={dish} isOpen={isSourceOpen} onClose={() => setSourceOpen(false)} />
        </>
      ) : (
        <IonContent>{isGone && <p className="empty-note">{DISH_COPY.deleted}</p>}</IonContent>
      )}
    </IonPage>
  )
}
