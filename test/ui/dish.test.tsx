import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { setCookPhoto } from '../../src/data/cooksRepo'
import { db } from '../../src/data/db'
import { cookPath, dishPath } from '../../src/navigation/paths'
import { isolated } from '../helpers/bidi'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { expectElementsInOrder, expectInOrder } from '../helpers/ionic'
import { fakeShrunkPhoto, PHOTO_URL, stubObjectUrls } from '../helpers/photo'
import { currentPath, renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

const MAJADRA_COOKS = [
  { day: '2026-10-03', method: 'עדשים חומות', verdict: 'weak' as const },
  { day: '2026-10-28', method: 'עדשים ירוקות', verdict: 'fine' as const, nextTime: 'יותר בצל' },
  { day: '2026-11-14', method: 'כוס עדשים ירוקות, כוס וחצי אורז', verdict: 'tasty' as const, nextTime: 'פחות כמון' },
]

const NOVEMBER_28_NOON = new Date(2026, 10, 28, 12).getTime()

describe('a dish page', () => {
  beforeEach(resetDb)
  freezeDate(NOVEMBER_28_NOON)
  stubObjectUrls()

  it('leads with the note that waits, and says after which cook it was written', async () => {
    const { dishId } = await seedDish("מג'דרה", MAJADRA_COOKS)

    renderAt(dishPath(dishId))

    expect(await screen.findByRole('heading', { level: 1, name: "מג'דרה" })).toBeInTheDocument()
    expect(screen.getByText('3 בישולים · האחרון ב־14 בנובמבר')).toBeInTheDocument()

    const note = screen.getByRole('region', { name: 'בפעם הבאה' })

    expect(note).not.toHaveAttribute('aria-label')
    expect(within(note).getByText('פחות כמון')).toHaveClass('next-time-text')
    expect(within(note).getByText('נכתב אחרי בישול 3')).toBeInTheDocument()
    await expectInOrder(['פחות כמון', 'בישול 3 · 14 בנובמבר', 'בישול 2 · 28 באוקטובר'])
  })

  it('keeps the earlier note in view while the newest cook is still in progress', async () => {
    const { dishId } = await seedDish("מג'דרה", [...MAJADRA_COOKS, { day: '2026-11-28' }])

    renderAt(dishPath(dishId))

    const note = await screen.findByRole('region', { name: 'בפעם הבאה' })

    expect(within(note).getByText('פחות כמון')).toBeInTheDocument()
    expect(within(note).getByText('נכתב אחרי בישול 3')).toBeInTheDocument()

    const lastCook = screen.getByRole('region', { name: 'הבישול האחרון' })

    expect(within(lastCook).getByText('בישול 4 · 28 בנובמבר')).toBeInTheDocument()
    expect(within(lastCook).getByText('עוד לא נכתב איך הכנת')).toBeInTheDocument()
  })

  it('shows the last cook first and no note once a newer cook was judged without one', async () => {
    const { dishId } = await seedDish("מג'דרה", [...MAJADRA_COOKS, { day: '2026-11-28', verdict: 'perfect' }])

    renderAt(dishPath(dishId))

    const lastCook = await screen.findByRole('region', { name: 'הבישול האחרון' })

    expect(screen.queryByRole('region', { name: 'בפעם הבאה' })).not.toBeInTheDocument()
    expect(screen.queryByText('פחות כמון')).not.toBeInTheDocument()
    expect(within(lastCook).getByText('מושלם')).toBeInTheDocument()
    expectElementsInOrder([screen.getByText('4 בישולים · האחרון ב־28 בנובמבר'), lastCook])
  })

  it('shows the last cook with its verdict, two lines of method and its photo', async () => {
    const { dishId, cookIds } = await seedDish("מג'דרה", MAJADRA_COOKS)

    await setCookPhoto(cookIds[2], fakeShrunkPhoto())
    renderAt(dishPath(dishId))

    const lastCook = await screen.findByRole('region', { name: 'הבישול האחרון' })

    expect(within(lastCook).getByText('בישול 3 · 14 בנובמבר')).toBeInTheDocument()
    expect(within(lastCook).getByText('טעים')).toBeInTheDocument()
    expect(within(lastCook).getByText('כוס עדשים ירוקות, כוס וחצי אורז')).toHaveClass('last-cook-method')
    await waitFor(() => expect(lastCook.querySelector('img')).toHaveAttribute('src', PHOTO_URL))
    expect(lastCook.querySelector('img')).toHaveAttribute('alt', `התמונה של ${isolated("מג'דרה")}`)
  })

  it('writes the year on cooks from another year', async () => {
    const { dishId } = await seedDish("מג'דרה", [
      { day: '2025-11-14', verdict: 'fine' },
      { day: '2025-12-02', verdict: 'tasty' },
    ])

    renderAt(dishPath(dishId))

    expect(await screen.findByText('2 בישולים · האחרון ב־2 בדצמבר 2025')).toBeInTheDocument()
    expect(screen.getByText('בישול 2 · 2 בדצמבר 2025')).toBeInTheDocument()
    expect(screen.getByText('בישול 1 · 14 בנובמבר 2025')).toBeInTheDocument()
  })

  it('lists the earlier cooks one row each, newest first, with their verdict words', async () => {
    const { dishId } = await seedDish("מג'דרה", MAJADRA_COOKS)

    renderAt(dishPath(dishId))

    const earlier = await screen.findByRole('region', { name: 'בישולים קודמים' })
    const [newerRow, olderRow, ...moreRows] = within(earlier).getAllByRole('button')

    expect(moreRows).toEqual([])
    expect(within(newerRow).getByText('בישול 2 · 28 באוקטובר')).toBeInTheDocument()
    expect(within(newerRow).getByText('בסדר')).toBeInTheDocument()
    expect(within(olderRow).getByText('בישול 1 · 3 באוקטובר')).toBeInTheDocument()
    expect(within(olderRow).getByText('לא משהו')).toBeInTheDocument()
  })

  it('opens an earlier cook from its row', async () => {
    const { dishId, cookIds } = await seedDish("מג'דרה", MAJADRA_COOKS)

    renderAt(dishPath(dishId))
    fireEvent.click(await screen.findByRole('button', { name: /בישול 1 · 3 באוקטובר/ }))

    await waitFor(() => expect(currentPath()).toBe(cookPath(dishId, cookIds[0])))
  })

  it('opens the last cook from its panel', async () => {
    const { dishId, cookIds } = await seedDish("מג'דרה", MAJADRA_COOKS)

    renderAt(dishPath(dishId))
    fireEvent.click(await screen.findByRole('button', { name: /בישול 3 · 14 בנובמבר/ }))

    await waitFor(() => expect(currentPath()).toBe(cookPath(dishId, cookIds[2])))
  })

  it('says a dish has no cooks yet and leaves out the count line', async () => {
    const { dishId } = await seedDish('שקשוקה')

    renderAt(dishPath(dishId))

    expect(await screen.findByText('עוד אין בישולים לתבשיל הזה.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'שקשוקה' })).toBeInTheDocument()
    expect(screen.queryByText(/בישולים ·/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'בישול חדש' })).toBeInTheDocument()
  })

  describe('a new cook', () => {
    freezeDate(new Date(2026, 10, 28, 19, 30).getTime())

    const todaysCookIds = async (dishId: string) =>
      (await db.cooks.where({ dishId }).toArray()).filter(({ day }) => day === '2026-11-28').map(({ id }) => id)

    it('starts a cook dated today and opens it', async () => {
      const { dishId } = await seedDish("מג'דרה", MAJADRA_COOKS)

      renderAt(dishPath(dishId))
      fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))

      await waitFor(async () => expect(await todaysCookIds(dishId)).toHaveLength(1))

      const [newCookId] = await todaysCookIds(dishId)

      await waitFor(() => expect(currentPath()).toBe(cookPath(dishId, newCookId)))
    })

    it("reopens today's empty cook on a second tap instead of starting another", async () => {
      const { dishId } = await seedDish("מג'דרה", MAJADRA_COOKS)
      const firstVisit = renderAt(dishPath(dishId))

      fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))
      await waitFor(async () => expect(await todaysCookIds(dishId)).toHaveLength(1))
      firstVisit.unmount()

      renderAt(dishPath(dishId))
      fireEvent.click(await screen.findByRole('button', { name: 'בישול חדש' }))

      const [reopenedCookId] = await todaysCookIds(dishId)

      await waitFor(() => expect(currentPath()).toBe(cookPath(dishId, reopenedCookId)))
      expect(await todaysCookIds(dishId)).toEqual([reopenedCookId])
    })
  })

  it('says a dish that is gone was deleted, with the way back home', async () => {
    renderAt(dishPath('no-such-dish'))

    expect(await screen.findByText('התבשיל הזה נמחק.')).toBeInTheDocument()
    expect(document.querySelector('ion-back-button')).toHaveAttribute('text', 'תבשילים')
    expect(screen.queryByRole('button', { name: 'עוד' })).not.toBeInTheDocument()
  })
})
