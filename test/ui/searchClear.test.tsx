import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { handKeyboardTo } from '../../src/components/keyboardHold'
import { resetDb } from '../helpers/db'
import { modalShown } from '../helpers/overlays'
import { pickerButton, pickerSearch, pickerSheet } from '../helpers/picker'
import { renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

const homeSearch = () => screen.findByRole('searchbox', { name: 'חיפוש תבשיל' })

const homeClear = () => screen.queryByRole('button', { name: 'ניקוי' })

async function seedThreeDishes() {
  await seedDish('שקשוקה')
  await seedDish('שקשוקה ירוקה')
  await seedDish("מג'דרה")
}

async function searchHome(text: string) {
  renderAt('/')
  fireEvent.change(await homeSearch(), { target: { value: text } })
}

function shownClear() {
  const clear = homeClear()

  if (!clear) {
    throw new Error('no ניקוי button is shown')
  }

  return clear
}

describe('the ✕ in a search field', () => {
  beforeEach(resetDb)
  afterEach(() => handKeyboardTo(null))

  it('shows only while the field holds text', async () => {
    await seedThreeDishes()
    renderAt('/')
    await homeSearch()
    expect(homeClear()).not.toBeInTheDocument()

    fireEvent.change(await homeSearch(), { target: { value: 'שק' } })

    expect(homeClear()).toBeInTheDocument()
  })

  it('empties the home search and lists every dish again', async () => {
    await seedThreeDishes()
    await searchHome('מג')
    expect(screen.queryByText('שקשוקה')).not.toBeInTheDocument()

    fireEvent.click(shownClear())

    expect(await homeSearch()).toHaveValue('')
    expect(await screen.findByText('שקשוקה')).toBeInTheDocument()
    expect(screen.getByText('שקשוקה ירוקה')).toBeInTheDocument()
    expect(homeClear()).not.toBeInTheDocument()
  })

  it('keeps a touch on it from taking focus, so a keyboard that is up stays up', async () => {
    await seedThreeDishes()
    await searchHome('שק')

    expect(fireEvent.pointerDown(shownClear())).toBe(false)
  })

  it('leaves focus alone when the field was not being typed in, so a keyboard that is down stays down', async () => {
    await seedThreeDishes()
    await searchHome('שק')

    fireEvent.click(shownClear())

    expect(document.body).toHaveFocus()
  })

  it('moves focus on to the field when it was reached from the keyboard', async () => {
    await seedThreeDishes()
    await searchHome('שק')
    shownClear().focus()

    fireEvent.click(shownClear())

    expect(await homeSearch()).toHaveFocus()
  })

  it('empties the picker search, drops the הוספת row and lists every dish', async () => {
    await seedThreeDishes()
    renderAt('/')

    const shown = modalShown()

    fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))
    await shown
    fireEvent.change(await within(pickerSheet()).findByRole('searchbox', { name: 'שם התבשיל' }), {
      target: { value: 'חומוס' },
    })
    expect(await pickerButton(/^הוספת/)).toBeInTheDocument()

    fireEvent.click(within(pickerSheet()).getByRole('button', { name: 'ניקוי' }))

    expect(pickerSearch()).toHaveValue('')
    expect(within(pickerSheet()).queryByRole('button', { name: /^הוספת/ })).not.toBeInTheDocument()
    expect(await pickerButton('שקשוקה')).toBeInTheDocument()
    expect(await pickerButton('שקשוקה ירוקה')).toBeInTheDocument()
    expect(await pickerButton("מג'דרה")).toBeInTheDocument()
  })
})
