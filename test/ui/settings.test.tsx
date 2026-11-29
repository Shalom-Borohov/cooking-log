import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_BACKUP_FILE_BYTES } from '../../src/data/backup'
import { setCookPhoto } from '../../src/data/cooksRepo'
import { setSourcePhoto } from '../../src/data/dishesRepo'
import { resetDb } from '../helpers/db'
import { toastMessages } from '../helpers/overlays'
import { shrunkPhoto } from '../helpers/photo'
import { renderAt } from '../helpers/renderAt'
import { seedDish } from '../helpers/seed'

const PHOTO = shrunkPhoto(new Uint8Array([1]).buffer, new Uint8Array([2]).buffer)

describe('settings', () => {
  beforeEach(resetDb)

  it('says what the backup holds: dishes, cooks and photos', async () => {
    const majadra = await seedDish("מג'דרה", [{ day: '2026-11-14' }, { day: '2026-11-28', verdict: 'tasty' }])

    await seedDish('שקשוקה')
    await setCookPhoto(majadra.cookIds[0], PHOTO)
    await setSourcePhoto(majadra.dishId, PHOTO)

    renderAt('/settings')

    expect(await screen.findByText('2 תבשילים · 2 בישולים · 2 תמונות')).toBeVisible()
    expect(screen.getByRole('heading', { level: 1, name: 'הגדרות' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'ייצוא גיבוי' })).toBeVisible()
    expect(screen.getByText(/^גרסה 0\.1\.0/)).toBeInTheDocument()
  })

  it('refuses a file too large to be a backup without reading it', async () => {
    const tooLarge = new File(['zip'], 'cooking-backup.zip', { type: 'application/zip' })
    const readFile = vi.spyOn(tooLarge, 'arrayBuffer')

    Object.defineProperty(tooLarge, 'size', { value: MAX_BACKUP_FILE_BYTES + 1 })
    renderAt('/settings')
    fireEvent.change(await screen.findByLabelText('קובץ גיבוי'), { target: { files: [tooLarge] } })

    await waitFor(() => expect(toastMessages()).toContain('הקובץ אינו גיבוי תקין'))
    expect(readFile).not.toHaveBeenCalled()
  })
})
