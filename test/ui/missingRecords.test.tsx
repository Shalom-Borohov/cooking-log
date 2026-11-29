import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/data/db'
import { dishPath, HOME_PATH } from '../../src/navigation/paths'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { modalShown } from '../helpers/overlays'
import { dish } from '../helpers/records'
import { currentPath, renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

const NOVEMBER_28_NOON = new Date(2026, 10, 28, 12).getTime()

const DELETED_COOK = 'הבישול הזה נמחק.'

const DELETED_DISH = 'התבשיל הזה נמחק.'

const LOADED_RECORDS_PAUSE = 50

const LATER_DISH_ID = 'later-dish'

const COOK_PAGE = /\/cooks\//

const pause = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds))

function watchForText(text: string) {
  let isShown = false

  const observer = new MutationObserver(() => {
    if (document.body.textContent?.includes(text)) {
      isShown = true
    }
  })

  observer.observe(document.body, { childList: true, subtree: true, characterData: true })

  return () => {
    observer.disconnect()

    return isShown
  }
}

describe('a page whose record is not there yet', () => {
  beforeEach(resetDb)
  freezeDate(NOVEMBER_28_NOON)

  it('never says a brand-new cook was deleted', async () => {
    const { dishId } = await seedDish("מג'דרה")

    renderAt(dishPath(dishId))

    const wasShown = watchForText(DELETED_COOK)

    fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))

    await waitFor(() => expect(currentPath()).toMatch(COOK_PAGE))
    expect(await screen.findByRole('heading', { level: 1, name: 'בישול 1' })).toBeInTheDocument()
    expect(wasShown()).toBe(false)
  })

  it('never says the first cook of a dish created in the picker was deleted', async () => {
    renderAt(HOME_PATH)

    const wasShown = watchForText(DELETED_COOK)
    const shown = modalShown()

    fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))
    await shown
    fireEvent.change(await screen.findByRole('searchbox', { name: 'שם התבשיל' }), { target: { value: 'חומוס' } })
    fireEvent.click(await screen.findByRole('button', { name: /^הוספת/ }))

    await waitFor(() => expect(currentPath()).toMatch(COOK_PAGE))
    expect(await screen.findByRole('heading', { level: 1, name: 'בישול 1' })).toBeInTheDocument()
    expect(wasShown()).toBe(false)
  })

  it('never says a dish that shows up a moment later was deleted', async () => {
    renderAt(dishPath(LATER_DISH_ID))

    const wasShown = watchForText(DELETED_DISH)

    await pause(LOADED_RECORDS_PAUSE)
    await db.dishes.add(dish({ id: LATER_DISH_ID, name: 'שקשוקה' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'שקשוקה' })).toBeInTheDocument()
    expect(wasShown()).toBe(false)
  })

  it('says a dish was deleted as soon as it goes while its page is open', async () => {
    const { dishId } = await seedDish('שקשוקה')

    renderAt(dishPath(dishId))
    await screen.findByRole('heading', { level: 1, name: 'שקשוקה' })
    await db.dishes.delete(dishId)

    expect(await screen.findByText(DELETED_DISH)).toBeInTheDocument()
  })
})
