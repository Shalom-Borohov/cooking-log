import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { handKeyboardTo } from '../../src/components/keyboardHold'
import { isolated } from '../helpers/bidi'
import { resetDb } from '../helpers/db'
import { modalShown, shownSheetName, toastMessages } from '../helpers/overlays'
import { currentPath, renderAt } from '../helpers/renderAt'

vi.mock('../../src/data/dishesRepo', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/data/dishesRepo')>()
  const { DuplicateNameError } = await import('../../src/data/errors')

  return {
    ...original,
    createDish: async (name: string) => {
      throw new DuplicateNameError(name)
    },
  }
})

describe('the dish picker when the typed name was just taken', () => {
  beforeEach(resetDb)
  afterEach(() => handKeyboardTo(null))

  it('says a dish already has that name and stays open', async () => {
    renderAt('/')

    const shown = modalShown()

    fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))
    await shown

    const sheet = (await screen.findByRole('searchbox', { name: 'שם התבשיל' })).closest('ion-modal')

    if (!sheet) {
      throw new Error('the dish picker is not open')
    }

    fireEvent.change(within(sheet).getByRole('searchbox', { name: 'שם התבשיל' }), { target: { value: 'שקשוקה' } })
    fireEvent.click(await within(sheet).findByRole('button', { name: `הוספת „${isolated('שקשוקה')}“` }))

    await waitFor(() => expect(toastMessages()).toContain('כבר יש תבשיל בשם הזה'))
    expect(shownSheetName()).toBe('בישול חדש')
    expect(currentPath()).toBe('/')
  })
})
