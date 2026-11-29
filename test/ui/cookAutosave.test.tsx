import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { updateCook } from '../../src/data/cooksRepo'
import { db } from '../../src/data/db'
import { cookPath } from '../../src/navigation/paths'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { toastMessages } from '../helpers/overlays'
import { renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

vi.mock('../../src/data/cooksRepo', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/data/cooksRepo')>()

  return { ...actual, updateCook: vi.fn(actual.updateCook) }
})

const TODAY = new Date(2026, 10, 28, 18).getTime()

const SHORTER_THAN_THE_PAUSE = { timeout: 150 }

const storedCook = (cookId: string) => db.cooks.get(cookId)

async function openNewCook() {
  const { dishId, cookIds } = await seedDish("מג'דרה", [{ day: '2026-11-28' }])
  const [cookId] = cookIds
  const page = renderAt(cookPath(dishId, cookId))

  return { cookId, page }
}

const methodField = () => screen.findByRole('textbox', { name: 'איך הכנתי' })

describe('a cook page saving by itself', () => {
  beforeEach(resetDb)
  freezeDate(TODAY)

  it('saves the method at once when the field is left', async () => {
    const { cookId } = await openNewCook()
    const field = await methodField()

    fireEvent.change(field, { target: { value: 'בצל 25 דקות' } })
    fireEvent.blur(field)

    await waitFor(async () => expect((await storedCook(cookId))?.method).toBe('בצל 25 דקות'), SHORTER_THAN_THE_PAUSE)
  })

  it('saves the note for next time when the page closes before the pause ends', async () => {
    const { cookId, page } = await openNewCook()

    fireEvent.change(await screen.findByRole('textbox', { name: 'בפעם הבאה' }), { target: { value: 'פחות כמון' } })
    page.unmount()

    await waitFor(async () => expect((await storedCook(cookId))?.nextTime).toBe('פחות כמון'), SHORTER_THAN_THE_PAUSE)
  })

  it('keeps the text as typed while other parts of the cook save', async () => {
    const { cookId } = await openNewCook()
    const field = await methodField()

    fireEvent.change(field, { target: { value: 'חצי כפית כמון ' } })
    fireEvent.click(screen.getByRole('button', { name: 'מושלם' }))

    await waitFor(async () => expect((await storedCook(cookId))?.method).toBe('חצי כפית כמון'))
    expect((await storedCook(cookId))?.verdict).toBe('perfect')
    expect(field).toHaveValue('חצי כפית כמון ')
  })

  it('takes the saved mark away when the latest save fails', async () => {
    await openNewCook()

    fireEvent.click(await screen.findByRole('button', { name: 'טעים' }))
    expect(await screen.findByText('נשמר')).toBeInTheDocument()

    vi.mocked(updateCook).mockRejectedValueOnce(new Error('the disk is full'))
    fireEvent.click(screen.getByRole('button', { name: 'מושלם' }))

    await waitFor(() => expect(toastMessages()).toContain('הפעולה לא הצליחה'))
    expect(screen.queryByText('נשמר')).not.toBeInTheDocument()
  })
})
