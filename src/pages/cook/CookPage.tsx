import { IonContent, IonPage } from '@ionic/react'
import { useParams } from 'react-router-dom'
import { useRecordGone } from '../../components/useRecordGone'
import { COMMON_COPY } from '../../copy/common'
import { useRecords } from '../../data/hooks'
import { cookNumber, cooksOfDish } from '../../domain/cookOrder'
import type { Cook, Dish } from '../../domain/types'
import { noteBefore } from '../../domain/waitingNote'
import { dishPath, HOME_PATH } from '../../navigation/paths'
import './cook.css'
import './moments.css'
import { CookHeader } from './CookHeader'
import { CookTitle } from './CookTitle'
import { COOK_COPY } from './copy'
import { DeleteCookButton } from './DeleteCookButton'
import { LastNote } from './LastNote'
import { MethodPanel } from './MethodPanel'
import { OutcomePanel } from './OutcomePanel'
import { useCookSave } from './useCookSave'

type CookScreenProps = {
  dish: Dish
  cook: Cook
  cooks: Cook[]
}

function CookScreen({ dish, cook, cooks }: CookScreenProps) {
  const { isSaved, save, markSaved } = useCookSave(cook.id)
  const dishCooks = cooksOfDish(cooks, dish.id)
  const lastNote = noteBefore(dishCooks, cook.id)
  const title = COMMON_COPY.cookNumber(cookNumber(dishCooks, cook.id))

  return (
    <>
      <CookHeader backPath={dishPath(dish.id)} backText={dish.name} isSaved={isSaved} />
      <IonContent>
        <div className="page-body cook-page">
          <CookTitle title={title} day={cook.day} onDayChange={(day) => save({ day })} />
          {lastNote && <LastNote note={lastNote} />}
          <MethodPanel dish={dish} cook={cook} save={save} onSaved={markSaved} />
          <OutcomePanel cook={cook} save={save} />
          <DeleteCookButton cook={cook} title={title} />
        </div>
      </IonContent>
    </>
  )
}

type MissingCookProps = {
  backPath: string
  backText: string
  isGone: boolean
}

function MissingCook({ backPath, backText, isGone }: MissingCookProps) {
  return (
    <>
      <CookHeader backPath={backPath} backText={backText} isSaved={false} />
      <IonContent>{isGone && <p className="empty-note">{COOK_COPY.deletedCook}</p>}</IonContent>
    </>
  )
}

export function CookPage() {
  const { dishId, cookId } = useParams()
  const records = useRecords()
  const dish = records?.dishes.find(({ id }) => id === dishId)
  const cook = records?.cooks.find(({ id }) => id === cookId)
  const isFound = dish !== undefined && cook?.dishId === dish.id
  const isGone = useRecordGone(isFound, records !== undefined)

  return (
    <IonPage>
      {records && dish && cook?.dishId === dish.id ? (
        <CookScreen key={cook.id} dish={dish} cook={cook} cooks={records.cooks} />
      ) : (
        <MissingCook
          backPath={dishId ? dishPath(dishId) : HOME_PATH}
          backText={dish ? dish.name : COMMON_COPY.back}
          isGone={isGone}
        />
      )}
    </IonPage>
  )
}
