import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../src/App'
import { setCookPhoto } from '../../src/data/cooksRepo'
import { db } from '../../src/data/db'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { shrunkPhoto } from '../helpers/photo'
import {
  dishWithUnreadableName,
  EXPORT_BUTTON,
  HOME_HASH,
  openAppAt,
  prepareRecoveryScreen,
  RECOVERY_HEADING,
  RELOAD_BUTTON,
  sharedArchive,
  storeDishWithUnreadableName,
} from '../helpers/recovery'
import { spyOnReload } from '../helpers/reload'
import { seedDish } from '../helpers/seed'
import { expiredTap, stubShare } from '../helpers/share'

const NOW = new Date(2026, 10, 28, 9, 0).getTime()

const PHOTO = shrunkPhoto(new Uint8Array([255, 216, 7]).buffer, new Uint8Array([255, 216, 8]).buffer)

async function seedWithBadDish() {
  const { dishId, cookIds } = await seedDish("מג'דרה", [{ day: '2026-11-14', verdict: 'tasty' }])

  await setCookPhoto(cookIds[0], PHOTO)
  await storeDishWithUnreadableName()

  return { dishId, cookId: cookIds[0] }
}

async function openOnBadDish() {
  const seeded = await seedWithBadDish()

  await openAppAt(HOME_HASH)

  return seeded
}

const tapExport = () => fireEvent.click(screen.getByRole('button', { name: EXPORT_BUTTON }))

describe('a page that cannot draw', () => {
  prepareRecoveryScreen()
  freezeDate(NOW)

  it('shows the recovery screen instead of a blank page', async () => {
    await seedWithBadDish()

    expect(await openAppAt(HOME_HASH)).toBeVisible()
    expect(screen.getByText('אי אפשר להציג את המסך. אפשר לייצא גיבוי של מה ששמור במכשיר.')).toBeVisible()
    expect(screen.getByRole('button', { name: EXPORT_BUTTON })).toBeVisible()
    expect(screen.getByRole('button', { name: RELOAD_BUTTON })).toBeVisible()
  })

  it('exports the same zip as settings, every record included, the bad one as it is', async () => {
    const share = stubShare()
    const { dishId, cookId } = await openOnBadDish()
    const storedDish = await db.dishes.get(dishId)
    const storedCook = await db.cooks.get(cookId)

    tapExport()

    const { fileName, data, files } = await sharedArchive(share)

    expect(fileName).toBe('cooking-log-backup-2026-11-28.zip')
    expect(data.dishes).toHaveLength(2)
    expect(data.dishes).toContainEqual(storedDish)
    expect(data.dishes).toContainEqual(dishWithUnreadableName)
    expect(data.cooks).toEqual([storedCook])
    expect([...files[`photos/${storedCook?.photoId}.jpg`]]).toEqual([255, 216, 7])
    expect([...files[`thumbnails/${storedCook?.photoId}.jpg`]]).toEqual([255, 216, 8])
  })

  it('keeps the file for another tap when the share tap expired, and shares it again', async () => {
    const share = stubShare(expiredTap)

    await openOnBadDish()
    tapExport()

    expect(await screen.findByText('הגיבוי מוכן לשיתוף.')).toBeVisible()

    share.mockResolvedValue(undefined)
    fireEvent.click(screen.getByRole('button', { name: 'שיתוף' }))

    await waitFor(() => expect(share).toHaveBeenCalledTimes(2))
    expect(share.mock.calls[1][0].files).toEqual(share.mock.calls[0][0].files)
    expect(await screen.findByRole('button', { name: EXPORT_BUTTON })).toBeVisible()
  })

  it('says so in a status line when the export fails', async () => {
    stubShare(() => Promise.reject(new Error('share failed')))

    await openOnBadDish()
    tapExport()

    expect(await screen.findByText('הפעולה לא הצליחה')).toBeVisible()
    expect(screen.getByText('הפעולה לא הצליחה').closest('[role="status"]')).not.toBeNull()
  })

  it('never changes what is stored', async () => {
    const share = stubShare()
    await seedWithBadDish()

    const before = { dishes: await db.dishes.toArray(), cooks: await db.cooks.toArray() }

    await openAppAt(HOME_HASH)
    tapExport()
    await sharedArchive(share)

    expect({ dishes: await db.dishes.toArray(), cooks: await db.cooks.toArray() }).toEqual(before)
    expect(await db.table(db.dishes.name).get(dishWithUnreadableName.id)).toEqual(dishWithUnreadableName)
  })

  it('reloads at the start, so the page that could not draw does not open again', async () => {
    const reload = spyOnReload()

    await openOnBadDish()
    fireEvent.click(screen.getByRole('button', { name: RELOAD_BUTTON }))

    expect(window.location.hash).toBe('')
    expect(reload).toHaveBeenCalledOnce()
  })
})

describe('the app with sound records', () => {
  beforeEach(resetDb)

  it('does not show the recovery screen', async () => {
    await seedDish("מג'דרה", [{ day: '2026-11-14', verdict: 'tasty' }])
    window.location.hash = HOME_HASH
    render(<App />)

    expect(await screen.findByText("מג'דרה")).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: RECOVERY_HEADING })).not.toBeInTheDocument()
    window.location.hash = ''
  })
})
