import { IonApp } from '@ionic/react'
import { IonReactMemoryRouter } from '@ionic/react-router'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useNavigationType } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '../../src/App'
import { db } from '../../src/data/db'
import { RecordsProvider } from '../../src/data/RecordsProvider'
import { dishPath } from '../../src/navigation/paths'
import { isolated } from '../helpers/bidi'
import { resetDb } from '../helpers/db'
import {
  actionSheetButtons,
  actionSheetShown,
  alertHeader,
  alertMessage,
  alertShown,
  answerAlert,
  clickActionSheetButton,
  clickAlertButton,
  shownSheetName,
  toastMessages,
} from '../helpers/overlays'
import { currentPath, renderAt } from '../helpers/renderAt'
import { LocationProbe } from '../helpers/LocationProbe'
import { seedDish } from '../helpers/seed'

const NAVIGATION_TYPE_TEST_ID = 'navigation-type'

function NavigationTypeProbe() {
  return <output data-testid={NAVIGATION_TYPE_TEST_ID}>{useNavigationType()}</output>
}

function renderWithNavigationType(path: string) {
  render(
    <IonApp>
      <RecordsProvider>
        <IonReactMemoryRouter initialEntries={[path]}>
          <AppRoutes />
          <LocationProbe />
          <NavigationTypeProbe />
        </IonReactMemoryRouter>
      </RecordsProvider>
    </IonApp>,
  )
}

async function openMenu() {
  const shown = actionSheetShown()

  fireEvent.click(await screen.findByRole('button', { name: 'עוד' }))
  await shown
}

async function chooseInMenu(text: string) {
  await openMenu()

  const shown = alertShown()

  clickActionSheetButton(text)
  await shown
}

describe("a dish's ⋯ menu", () => {
  beforeEach(resetDb)

  it('offers rename, the recipe source, delete and cancel', async () => {
    const { dishId } = await seedDish("מג'דרה")

    renderAt(dishPath(dishId))
    await openMenu()

    expect(actionSheetButtons()).toEqual(['שינוי שם', 'מקור המתכון', 'מחיקת התבשיל', 'ביטול'])
  })

  it('renames the dish and keeps its cooks', async () => {
    const { dishId } = await seedDish("מג'דרה", [{ day: '2026-11-14', verdict: 'tasty' }])

    renderAt(dishPath(dishId))
    await chooseInMenu('שינוי שם')
    answerAlert("מג'דרה ירוקה", 'שמירה')

    expect(await screen.findByRole('heading', { level: 1, name: "מג'דרה ירוקה" })).toBeInTheDocument()
    expect(screen.getByText('בישול אחד · האחרון ב־14 בנובמבר')).toBeInTheDocument()
  })

  it('says so when another dish already has the name', async () => {
    const { dishId } = await seedDish("מג'דרה")

    await seedDish('שקשוקה')
    renderAt(dishPath(dishId))
    await chooseInMenu('שינוי שם')
    answerAlert(' שקשוקה ', 'שמירה')

    await waitFor(() => expect(toastMessages()).toContain('כבר יש תבשיל בשם הזה'))
    expect((await db.dishes.get(dishId))?.name).toBe("מג'דרה")
  })

  it('opens the recipe source of the dish', async () => {
    const { dishId } = await seedDish("מג'דרה")

    renderAt(dishPath(dishId))
    await openMenu()
    clickActionSheetButton('מקור המתכון')

    await waitFor(() => expect(shownSheetName()).toBe('מקור המתכון'))
  })

  it('deletes the dish with its cooks after a confirm, and goes back home', async () => {
    const { dishId } = await seedDish("מג'דרה", [{ day: '2026-11-14' }, { day: '2026-11-20' }])

    renderAt(dishPath(dishId))
    await chooseInMenu('מחיקת התבשיל')

    expect(alertHeader()).toBe(`למחוק את ${isolated("מג'דרה")}?`)
    expect(alertMessage()).toBe('כל הבישולים שלו והתמונות שלהם יימחקו מהטלפון.')
    clickAlertButton('מחיקה')

    await waitFor(() => expect(currentPath()).toBe('/'))
    expect(await db.dishes.count()).toBe(0)
    expect(await db.cooks.count()).toBe(0)
  })

  it('replaces the deleted dish in history, so back does not return to it', async () => {
    const { dishId } = await seedDish("מג'דרה")

    renderWithNavigationType(dishPath(dishId))
    await chooseInMenu('מחיקת התבשיל')
    clickAlertButton('מחיקה')

    await waitFor(() => expect(currentPath()).toBe('/'))
    expect(screen.getByTestId(NAVIGATION_TYPE_TEST_ID).textContent).toBe('REPLACE')
  })
})
