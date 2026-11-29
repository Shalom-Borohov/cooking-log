import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { currentPath, renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

const NOVEMBER_28_NOON = new Date(2026, 10, 28, 12).getTime()

const dishRows = async () => within(await screen.findByRole('list', { name: 'תבשילים' })).findAllByRole('button')

async function seedKitchen() {
  await seedDish('פסטה ברוטב פטריות')
  await seedDish('שקשוקה', [
    { day: '2026-11-14', verdict: 'tasty' },
    { day: '2026-11-21', verdict: 'perfect' },
  ])
  await seedDish("מג'דרה", [{ day: '2026-11-27', verdict: 'tasty', nextTime: 'פחות כמון' }])
}

describe('home', () => {
  beforeEach(resetDb)
  freezeDate(NOVEMBER_28_NOON)

  it('lists the dishes by their last cook, each with its waiting note or how long ago, and its verdict', async () => {
    await seedKitchen()

    renderAt('/')

    const [majadra, shakshuka, pasta] = await dishRows()

    expect(majadra).toHaveTextContent("מג'דרה")
    expect(within(majadra).getByText('פחות כמון')).toHaveClass('next-time-text')
    expect(within(majadra).getByText('טעים')).toBeInTheDocument()
    expect(shakshuka).toHaveTextContent('שקשוקה')
    expect(within(shakshuka).getByText('לפני שבוע · 2 בישולים')).toBeInTheDocument()
    expect(within(shakshuka).getByText('מושלם')).toBeInTheDocument()
    expect(pasta).toHaveTextContent('פסטה ברוטב פטריות')
    expect(within(pasta).getByText('עוד אין בישולים')).toBeInTheDocument()
  })

  it('counts the dishes and the notes waiting under the title', async () => {
    await seedKitchen()
    await seedDish('מרק עדשים', [{ day: '2026-11-20', nextTime: 'יותר לימון' }])

    renderAt('/')

    expect(await screen.findByRole('heading', { level: 1, name: 'תבשילים' })).toBeInTheDocument()
    expect(await screen.findByText('4 תבשילים · 2 הערות מחכות')).toBeInTheDocument()
  })

  it('says one note waits', async () => {
    await seedDish("מג'דרה", [{ day: '2026-11-27', nextTime: 'פחות כמון' }])

    renderAt('/')

    expect(await screen.findByText('תבשיל אחד · הערה אחת מחכה')).toBeInTheDocument()
  })

  it('leaves the waiting part out when no note waits', async () => {
    await seedDish('שקשוקה', [{ day: '2026-11-21', verdict: 'perfect' }])

    renderAt('/')

    expect(await screen.findByText('תבשיל אחד')).toHaveClass('page-meta')
  })

  it('filters the dishes by name as the owner types in the search field', async () => {
    await seedKitchen()

    renderAt('/')
    await dishRows()
    fireEvent.change(screen.getByRole('searchbox', { name: 'חיפוש תבשיל' }), { target: { value: 'שקש' } })

    const rows = await dishRows()

    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveTextContent('שקשוקה')
  })

  it('says when no dish has the name searched for', async () => {
    await seedKitchen()

    renderAt('/')
    await dishRows()
    fireEvent.change(screen.getByRole('searchbox', { name: 'חיפוש תבשיל' }), { target: { value: 'סושי' } })

    expect(await screen.findByText('אין תבשיל בשם הזה')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'תבשילים' })).not.toBeInTheDocument()
  })

  it('opens the dish page when a row is tapped', async () => {
    const { dishId } = await seedDish('שקשוקה')

    renderAt('/')
    fireEvent.click((await dishRows())[0])

    await waitFor(() => expect(currentPath()).toBe(`/dishes/${dishId}`))
  })

  it('opens הגדרות from the gear', async () => {
    renderAt('/')
    fireEvent.click(await screen.findByRole('button', { name: 'הגדרות' }))

    await waitFor(() => expect(currentPath()).toBe('/settings'))
  })

  it('invites the first cook when there are no dishes yet', async () => {
    renderAt('/')

    expect(await screen.findByText('עוד אין כאן תבשילים. בישול ראשון מתחיל בכפתור למטה.')).toHaveClass('empty-note')
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'בישול חדש' })).toBeInTheDocument()
  })
})
