import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from '../../src/data/db'
import { setSourceText } from '../../src/data/dishesRepo'
import { cookPath, dishPath } from '../../src/navigation/paths'
import { isolated } from '../helpers/bidi'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { alertHeader, alertShown, clickAlertButton, modalShown, shownSheetName } from '../helpers/overlays'
import { cameraPhoto, fakeShrunkPhoto, stubObjectUrls } from '../helpers/photo'
import { currentPath, renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

vi.mock('../../src/photo/shrink', () => ({ shrinkPhoto: async () => fakeShrunkPhoto() }))

const TODAY = new Date(2026, 10, 28, 18).getTime()

const storedCook = (cookId: string) => db.cooks.get(cookId)

type SeededCooks = NonNullable<Parameters<typeof seedDish>[1]>

async function openCook(cooks: SeededCooks = [{ day: '2026-11-28' }]) {
  const { dishId, cookIds } = await seedDish("מג'דרה", cooks)
  const cookId = cookIds[cookIds.length - 1]

  renderAt(cookPath(dishId, cookId))

  return { dishId, cookId, cookIds }
}

describe('a cook page', () => {
  beforeEach(resetDb)
  freezeDate(TODAY)
  stubObjectUrls()

  it('saves the method as it is typed and says it was saved', async () => {
    const { cookId } = await openCook()

    fireEvent.change(await screen.findByRole('textbox', { name: 'איך הכנתי' }), {
      target: { value: 'חצי כפית כמון' },
    })

    await waitFor(async () => expect((await storedCook(cookId))?.method).toBe('חצי כפית כמון'))
    expect(await screen.findByText('נשמר')).toBeInTheDocument()
  })

  it('saves the verdict on a tap and clears it on a second tap', async () => {
    const { cookId } = await openCook()
    const tasty = await screen.findByRole('button', { name: 'טעים' })

    fireEvent.click(tasty)

    await waitFor(async () => expect((await storedCook(cookId))?.verdict).toBe('tasty'))
    expect(tasty).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(tasty)

    await waitFor(async () => expect((await storedCook(cookId))?.verdict).toBeUndefined())
    expect(tasty).toHaveAttribute('aria-pressed', 'false')
  })

  it('fills the open ring into a magnet once a note for next time is written, and saves it', async () => {
    const { cookId } = await openCook()
    const nextTime = await screen.findByRole('textbox', { name: 'בפעם הבאה' })
    const magnet = nextTime.closest('.cook-next-time')?.querySelector('.magnet')

    expect(nextTime).toHaveAttribute('placeholder', 'מה לשנות בפעם הבאה?')
    expect(magnet).toHaveAttribute('data-placed', 'false')

    fireEvent.change(nextTime, { target: { value: 'פחות מלח' } })

    expect(magnet).toHaveAttribute('data-placed', 'true')
    expect(nextTime).toHaveClass('next-time-text')
    await waitFor(async () => expect((await storedCook(cookId))?.nextTime).toBe('פחות מלח'))
  })

  it('shows a saved note for next time with the magnet already placed', async () => {
    await openCook([{ day: '2026-11-28', nextTime: 'יותר בצל' }])

    const nextTime = await screen.findByRole('textbox', { name: 'בפעם הבאה' })

    expect(nextTime).toHaveValue('יותר בצל')
    expect(nextTime.closest('.cook-next-time')?.querySelector('.magnet')).toHaveAttribute('data-placed', 'true')
  })

  it('shows the note left last time on a later cook', async () => {
    await openCook([
      { day: '2026-11-01', verdict: 'fine', nextTime: 'לטגן את הבצל יותר זמן' },
      { day: '2026-11-28' },
    ])

    expect(await screen.findByText('ההערה מהפעם הקודמת')).toBeInTheDocument()
    expect(screen.getByText('לטגן את הבצל יותר זמן')).toHaveClass('next-time-text')
  })

  it('numbers the cook and shows its date as today', async () => {
    await openCook([{ day: '2026-11-01' }, { day: '2026-11-28' }])

    expect(await screen.findByRole('heading', { level: 1, name: 'בישול 2' })).toBeInTheDocument()
    expect(screen.getByText('היום, 28 בנובמבר')).toBeInTheDocument()
    expect(screen.getByLabelText('תאריך')).toHaveAttribute('max', '2026-11-28')
  })

  it('saves a new date at once and renumbers the cook', async () => {
    const { cookId } = await openCook([{ day: '2026-11-01' }, { day: '2026-11-28' }])

    await screen.findByRole('heading', { level: 1, name: 'בישול 2' })
    fireEvent.change(screen.getByLabelText('תאריך'), { target: { value: '2026-10-20' } })

    expect(await screen.findByRole('heading', { level: 1, name: 'בישול 1' })).toBeInTheDocument()
    expect(screen.getByText('20 באוקטובר')).toBeInTheDocument()
    expect((await storedCook(cookId))?.day).toBe('2026-10-20')
  })

  it('names yesterday in the date pill', async () => {
    await openCook([{ day: '2026-11-27' }])

    expect(await screen.findByText('אתמול, 27 בנובמבר')).toBeInTheDocument()
  })

  it('writes the year in the date pill of a cook from another year', async () => {
    await openCook([{ day: '2025-11-14' }])

    expect(await screen.findByText('14 בנובמבר 2025')).toBeInTheDocument()
  })

  it('keeps the date when a future day is picked', async () => {
    const { cookId } = await openCook()
    const dateInput = await screen.findByLabelText('תאריך')

    fireEvent.change(dateInput, { target: { value: '2026-12-02' } })

    expect(dateInput).toHaveValue('2026-11-28')
    expect((await storedCook(cookId))?.day).toBe('2026-11-28')
  })

  it('adds a photo, opens it full size and removes it after asking', async () => {
    const { cookId } = await openCook()

    fireEvent.change(await screen.findByLabelText('תמונה'), { target: { files: [cameraPhoto()] } })

    const showPhoto = await screen.findByRole('button', { name: 'הצגת התמונה' })

    expect((await storedCook(cookId))?.photoId).toBeDefined()
    expect(screen.getByLabelText('החלפת התמונה')).not.toHaveAttribute('capture')

    const shown = modalShown()

    fireEvent.click(showPhoto)
    await shown
    await waitFor(() => expect(shownSheetName()).toBe("מג'דרה"))

    const asked = alertShown()

    fireEvent.click(screen.getByRole('button', { name: 'מחיקת התמונה' }))
    await asked
    expect(alertHeader()).toBe('למחוק את התמונה?')
    clickAlertButton('מחיקה')

    await waitFor(async () => expect((await storedCook(cookId))?.photoId).toBeUndefined())
    expect(await screen.findByLabelText('תמונה')).toBeInTheDocument()
  })

  it('opens the recipe source of the dish', async () => {
    await openCook()

    const shown = modalShown()

    fireEvent.click(await screen.findByRole('button', { name: 'מקור המתכון' }))
    await shown
    await waitFor(() => expect(shownSheetName()).toBe('מקור המתכון'))
  })

  it('shows a web address in the recipe source as a link outside the app', async () => {
    const { dishId, cookIds } = await seedDish('שקשוקה', [{ day: '2026-11-28' }])

    await setSourceText(dishId, 'מהבלוג https://example.com/shakshuka')
    renderAt(cookPath(dishId, cookIds[0]))

    const link = await screen.findByRole('link', { name: 'מהבלוג https://example.com/shakshuka' })

    expect(link).toHaveAttribute('href', 'https://example.com/shakshuka')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('shows a recipe source without an address as plain text', async () => {
    const { dishId, cookIds } = await seedDish('עוף בתנור', [{ day: '2026-11-28' }])

    await setSourceText(dishId, 'הספר של סבתא, עמוד 42')
    renderAt(cookPath(dishId, cookIds[0]))

    expect(await screen.findByText('הספר של סבתא, עמוד 42')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('deletes the cook after asking and goes back to the dish', async () => {
    const { dishId, cookId } = await openCook([{ day: '2026-11-01' }, { day: '2026-11-28' }])
    const asked = alertShown()

    fireEvent.click(await screen.findByRole('button', { name: 'מחיקת הבישול' }))
    await asked
    expect(alertHeader()).toBe(`למחוק את ${isolated('בישול 2')}?`)
    clickAlertButton('מחיקה')

    await waitFor(() => expect(currentPath()).toBe(dishPath(dishId)))
    expect(await storedCook(cookId)).toBeUndefined()
  })

  it('says so when the cook no longer exists', async () => {
    const { dishId } = await seedDish("מג'דרה")

    renderAt(cookPath(dishId, 'gone-cook'))

    expect(await screen.findByText('הבישול הזה נמחק.')).toBeInTheDocument()
  })

  it('shows no note from last time on the first cook', async () => {
    await openCook()

    await screen.findByRole('textbox', { name: 'איך הכנתי' })
    expect(screen.queryByText('ההערה מהפעם הקודמת')).not.toBeInTheDocument()
  })
})
