import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/data/db'
import { cookPath, dishPath, HOME_PATH } from '../../src/navigation/paths'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { modalShown } from '../helpers/overlays'
import { currentPath, renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

const NOVEMBER_28_NOON = new Date(2026, 10, 28, 12).getTime()

function backButtonTo(label: string) {
  const button = document.querySelector(`.ion-page:not(.ion-page-hidden) ion-back-button[text="${label}"]`)

  if (!button) {
    throw new Error(`no back button to ${label} is shown`)
  }

  return button
}

async function newCookId(dishId: string) {
  const [cook] = await db.cooks.where({ dishId }).toArray()

  if (!cook) {
    throw new Error('no cook was started')
  }

  return cook.id
}

describe('going back from a cook', () => {
  beforeEach(resetDb)
  freezeDate(NOVEMBER_28_NOON)

  it('lands on the dish when the cook was started from home, and then goes home', async () => {
    const { dishId } = await seedDish('שקשוקה')

    renderAt(HOME_PATH)

    const shown = modalShown()

    fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))
    await shown

    const sheet = document.querySelector<HTMLElement>('ion-modal.dish-picker')

    if (!sheet) {
      throw new Error('the dish picker is not open')
    }

    fireEvent.click(await within(sheet).findByRole('button', { name: 'שקשוקה' }))
    await waitFor(async () => expect(currentPath()).toBe(cookPath(dishId, await newCookId(dishId))))
    await screen.findByRole('heading', { level: 1, name: 'בישול 1' })

    fireEvent.click(backButtonTo('שקשוקה'))
    await waitFor(() => expect(currentPath()).toBe(dishPath(dishId)))
    expect(await screen.findByRole('heading', { level: 1, name: 'שקשוקה' })).toBeInTheDocument()

    fireEvent.click(backButtonTo('תבשילים'))
    await waitFor(() => expect(currentPath()).toBe(HOME_PATH))
  })

  it('goes back to the dish it was opened from, and then home', async () => {
    const { dishId, cookIds } = await seedDish("מג'דרה", [{ day: '2026-11-14', verdict: 'tasty' }])

    renderAt(dishPath(dishId))
    fireEvent.click(await screen.findByRole('button', { name: /בישול 1 · 14 בנובמבר/ }))
    await waitFor(() => expect(currentPath()).toBe(cookPath(dishId, cookIds[0])))
    await screen.findByRole('heading', { level: 1, name: 'בישול 1' })

    fireEvent.click(backButtonTo("מג'דרה"))
    await waitFor(() => expect(currentPath()).toBe(dishPath(dishId)))

    fireEvent.click(backButtonTo('תבשילים'))
    await waitFor(() => expect(currentPath()).toBe(HOME_PATH))
  })
})
