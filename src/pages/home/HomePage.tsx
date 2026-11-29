import { IonButtons, IonContent, IonHeader, IonPage, IonToolbar, useIonRouter } from '@ionic/react'
import { useState } from 'react'
import { PlusIcon, SettingsIcon } from '../../components/icons'
import { holdKeyboard } from '../../components/keyboardHold'
import { COMMON_COPY } from '../../copy/common'
import { useRecords } from '../../data/hooks'
import { SETTINGS_PATH } from '../../navigation/paths'
import { DishPicker } from './DishPicker'
import { HomeList } from './HomeList'
import './home.css'

export function HomePage() {
  const records = useRecords()
  const router = useIonRouter()
  const [isPickerOpen, setPickerOpen] = useState(false)

  function openPicker() {
    holdKeyboard()
    setPickerOpen(true)
  }

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar className="home-toolbar">
          <IonButtons slot="end">
            <button
              type="button"
              className="round-button"
              aria-label={COMMON_COPY.settings}
              onClick={() => router.push(SETTINGS_PATH)}
            >
              <SettingsIcon />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="page-body has-floating-button">{records && <HomeList records={records} />}</div>
      </IonContent>
      <button type="button" className="primary-button floating-button" onClick={openPicker}>
        <PlusIcon />
        {COMMON_COPY.newCook}
      </button>
      <DishPicker isOpen={isPickerOpen} onClose={() => setPickerOpen(false)} />
    </IonPage>
  )
}
