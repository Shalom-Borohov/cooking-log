import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { handKeyboardTo } from '../../src/components/keyboardHold'
import { db } from '../../src/data/db'
import { isolated } from '../helpers/bidi'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { focusedTextField } from '../helpers/keyboard'
import { modalShown, shownSheetName } from '../helpers/overlays'
import { currentPath, renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

const NOVEMBER_28_NOON = new Date(2026, 10, 28, 12).getTime()

function pickerSheet() {
  const sheet = document.querySelector<HTMLElement>('ion-modal.dish-picker')

  if (!sheet) {
    throw new Error('the dish picker is not open')
  }

  return sheet
}

const pickerSearch = () => within(pickerSheet()).getByRole('searchbox', { name: 'שם התבשיל' })

const pickerButton = (name: string) => within(pickerSheet()).findByRole('button', { name })

async function openPicker() {
  renderAt('/')

  const shown = modalShown()

  fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))
  await shown
  await within(pickerSheet()).findByRole('searchbox', { name: 'שם התבשיל' })
}

const typeInPicker = (text: string) => fireEvent.change(pickerSearch(), { target: { value: text } })

const cooksOf = (dishId: string) => db.cooks.where({ dishId }).toArray()

async function dishNamed(name: string) {
  const dish = await db.dishes.filter((stored) => stored.name === name).first()

  if (!dish) {
    throw new Error(`no dish named ${name}`)
  }

  return dish
}

describe('the dish picker on home', () => {
  beforeEach(resetDb)
  freezeDate(NOVEMBER_28_NOON)
  afterEach(() => handKeyboardTo(null))

  it('opens as a named sheet with the search field focused', async () => {
    await openPicker()

    await waitFor(() => expect(shownSheetName()).toBe('בישול חדש'))
    await waitFor(() => expect(pickerSearch()).toHaveFocus())
    expect(document.querySelector('.keyboard-holder')).not.toBeInTheDocument()
  })

  it('keeps letters typed while the sheet slides in', async () => {
    renderAt('/')
    fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))

    focusedTextField().value = 'שק'

    await waitFor(() => expect(pickerSearch()).toHaveValue('שק'))
  })

  it('starts a cook dated today on a picked dish and opens it', async () => {
    const { dishId } = await seedDish('שקשוקה', [{ day: '2026-11-21', verdict: 'perfect' }])

    await seedDish("מג'דרה")
    await openPicker()
    fireEvent.click(await pickerButton('שקשוקה'))

    await waitFor(async () => expect(await cooksOf(dishId)).toHaveLength(2))

    const newCook = (await cooksOf(dishId)).find(({ day }) => day === '2026-11-28')

    await waitFor(() => expect(currentPath()).toBe(`/dishes/${dishId}/cooks/${newCook?.id}`))
  })

  it("reopens today's empty cook instead of adding a second one", async () => {
    const { dishId, cookIds } = await seedDish('שקשוקה', [{ day: '2026-11-28' }])

    await openPicker()
    fireEvent.click(await pickerButton('שקשוקה'))

    await waitFor(() => expect(currentPath()).toBe(`/dishes/${dishId}/cooks/${cookIds[0]}`))
    expect(await cooksOf(dishId)).toHaveLength(1)
  })

  it('creates a dish typed by name and opens its first cook', async () => {
    await seedDish('שקשוקה')
    await openPicker()
    typeInPicker('  פסטה ברוטב פטריות ')
    fireEvent.click(await pickerButton(`הוספת „${isolated('פסטה ברוטב פטריות')}“`))

    await waitFor(async () => expect((await dishNamed('פסטה ברוטב פטריות')).id).toBeDefined())

    const { id } = await dishNamed('פסטה ברוטב פטריות')

    await waitFor(async () => expect(await cooksOf(id)).toHaveLength(1))

    const [firstCook] = await cooksOf(id)

    await waitFor(() => expect(currentPath()).toBe(`/dishes/${id}/cooks/${firstCook.id}`))
  })

  it('filters the dishes by the typed name and offers no new dish for an exact name', async () => {
    await seedDish('שקשוקה')
    await seedDish('שקשוקה ירוקה')
    await seedDish("מג'דרה")
    await openPicker()
    typeInPicker('שקשוקה ')

    expect(await pickerButton('שקשוקה')).toBeInTheDocument()
    expect(await pickerButton('שקשוקה ירוקה')).toBeInTheDocument()
    expect(within(pickerSheet()).queryByRole('button', { name: "מג'דרה" })).not.toBeInTheDocument()
    expect(within(pickerSheet()).queryByRole('button', { name: /^הוספת/ })).not.toBeInTheDocument()
  })

  it('does the first row on return: creates the typed dish', async () => {
    await openPicker()
    typeInPicker('חומוס')
    fireEvent.keyDown(pickerSearch(), { key: 'Enter' })

    await waitFor(async () => expect((await dishNamed('חומוס')).id).toBeDefined())
    await waitFor(() => expect(currentPath()).toMatch(/^\/dishes\/.+\/cooks\/.+$/))
  })

  it('does the first row on return: picks the only matching dish', async () => {
    const { dishId } = await seedDish('שקשוקה')

    await openPicker()
    typeInPicker('שקשוקה')
    fireEvent.keyDown(pickerSearch(), { key: 'Enter' })

    await waitFor(() => expect(currentPath()).toMatch(new RegExp(`^/dishes/${dishId}/cooks/.+$`)))
  })

  it('puts the dish with exactly the typed name first, so return picks it', async () => {
    const { dishId } = await seedDish('שקשוקה', [{ day: '2026-10-01', verdict: 'tasty' }])

    await seedDish('שקשוקה ירוקה', [{ day: '2026-11-27', verdict: 'tasty' }])
    await openPicker()
    typeInPicker('שקשוקה')

    const [firstRow] = await within(pickerSheet()).findAllByRole('button', { name: /שקשוקה/ })

    expect(firstRow).toHaveTextContent(/^שקשוקה$/)
    fireEvent.keyDown(pickerSearch(), { key: 'Enter' })

    await waitFor(() => expect(currentPath()).toMatch(new RegExp(`^/dishes/${dishId}/cooks/.+$`)))
  })

  it('closes on ביטול without starting a cook', async () => {
    const { dishId } = await seedDish('שקשוקה')

    await openPicker()
    fireEvent.click(await pickerButton('ביטול'))

    await waitFor(() => expect(shownSheetName()).toBeUndefined())
    expect(currentPath()).toBe('/')
    expect(await cooksOf(dishId)).toHaveLength(0)
  })
})
