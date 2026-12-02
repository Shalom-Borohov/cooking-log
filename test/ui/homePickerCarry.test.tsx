import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { handKeyboardTo } from '../../src/components/keyboardHold'
import { deleteDish } from '../../src/data/dishesRepo'
import { isolated } from '../helpers/bidi'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { focusedTextField } from '../helpers/keyboard'
import { modalDismissed, modalShown } from '../helpers/overlays'
import { pickerButton, pickerSearch, pickerSheet } from '../helpers/picker'
import { currentPath, renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

const NOVEMBER_28_NOON = new Date(2026, 10, 28, 12).getTime()

const homeSearch = () => screen.findByRole('searchbox', { name: 'חיפוש תבשיל' })

async function searchHome(text: string) {
  fireEvent.change(await homeSearch(), { target: { value: text } })
}

async function tapNewCook() {
  const shown = modalShown()

  fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))
  await shown
  await within(pickerSheet()).findByRole('searchbox', { name: 'שם התבשיל' })
}

describe('the picker starts from the home search', () => {
  beforeEach(resetDb)
  freezeDate(NOVEMBER_28_NOON)
  afterEach(() => handKeyboardTo(null))

  it('carries a name that home found nothing for, ready to add', async () => {
    await seedDish("מג'דרה")
    renderAt('/')
    await searchHome('שקשוקה')
    expect(await screen.findByText('אין תבשיל בשם הזה')).toBeInTheDocument()

    await tapNewCook()

    expect(pickerSearch()).toHaveValue('שקשוקה')
    expect(await pickerButton(`הוספת „${isolated('שקשוקה')}“`)).toBeInTheDocument()
  })

  it('carries a search that matched, and ביטול leaves home searching it', async () => {
    await seedDish('שקשוקה')
    await seedDish('שקשוקה ירוקה')
    await seedDish("מג'דרה")
    renderAt('/')
    await searchHome('שקשוקה')

    await tapNewCook()

    expect(pickerSearch()).toHaveValue('שקשוקה')
    expect(await pickerButton('שקשוקה')).toBeInTheDocument()
    expect(await pickerButton('שקשוקה ירוקה')).toBeInTheDocument()

    const dismissed = modalDismissed()

    fireEvent.click(await pickerButton('ביטול'))
    await dismissed

    expect(await homeSearch()).toHaveValue('שקשוקה')
  })

  it('puts letters typed while the sheet slides up in place of the carried text', async () => {
    await seedDish("מג'דרה")
    renderAt('/')
    await searchHome('עוף')
    fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))

    focusedTextField().value = 'פסטה'

    await waitFor(() => expect(pickerSearch()).toHaveValue('פסטה'))
  })

  it('empties the home search once the picker starts a cook', async () => {
    const { dishId } = await seedDish('שקשוקה')

    await seedDish("מג'דרה")
    renderAt('/')
    await searchHome('שקשוקה')
    await tapNewCook()
    fireEvent.click(await pickerButton('שקשוקה'))

    await waitFor(() => expect(currentPath()).toMatch(new RegExp(`^/dishes/${dishId}/cooks/.+$`)))
    expect(screen.getByRole('searchbox', { name: 'חיפוש תבשיל', hidden: true })).toHaveValue('')
  })

  it('carries nothing once home has no dishes and hides its search field', async () => {
    const { dishId } = await seedDish('שקשוקה')

    renderAt('/')
    await searchHome('שקשוקה')
    await deleteDish(dishId)
    await waitFor(() => expect(screen.queryByRole('searchbox')).not.toBeInTheDocument())

    await tapNewCook()

    expect(pickerSearch()).toHaveValue('')
  })
})
