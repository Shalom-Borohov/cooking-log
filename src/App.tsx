import { IonApp, IonRouterOutlet } from '@ionic/react'
import { IonReactHashRouter } from '@ionic/react-router'
import { Route } from 'react-router-dom'
import { UpdateBar } from './appUpdate/UpdateBar'
import { RecordsProvider } from './data/RecordsProvider'
import { COOK_ROUTE, DISH_ROUTE, HOME_PATH, SETTINGS_PATH } from './navigation/paths'
import { CookPage } from './pages/cook/CookPage'
import { DishPage } from './pages/dish/DishPage'
import { HomePage } from './pages/home/HomePage'
import { SettingsPage } from './pages/settings/SettingsPage'
import { RecoveryBoundary } from './recovery/RecoveryBoundary'

export function AppRoutes() {
  return (
    <>
      <IonRouterOutlet>
        <Route path={HOME_PATH} element={<HomePage />} />
        <Route path={DISH_ROUTE} element={<DishPage />} />
        <Route path={COOK_ROUTE} element={<CookPage />} />
        <Route path={SETTINGS_PATH} element={<SettingsPage />} />
      </IonRouterOutlet>
      <UpdateBar />
    </>
  )
}

export function App() {
  return (
    <RecoveryBoundary>
      <IonApp>
        <RecordsProvider>
          <IonReactHashRouter>
            <AppRoutes />
          </IonReactHashRouter>
        </RecordsProvider>
      </IonApp>
    </RecoveryBoundary>
  )
}
