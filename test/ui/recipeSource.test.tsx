import { IonApp } from '@ionic/react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RecipeSourceSheet } from '../../src/components/RecipeSourceSheet'
import { db } from '../../src/data/db'
import { setSourcePhoto, setSourceText } from '../../src/data/dishesRepo'
import { useRecords } from '../../src/data/hooks'
import { RecordsProvider } from '../../src/data/RecordsProvider'
import { resetDb } from '../helpers/db'
import { alertHeader, alertMessage, alertShown, clickAlertButton } from '../helpers/overlays'
import { cameraPhoto, fakeShrunkPhoto, stubObjectUrls } from '../helpers/photo'
import { seedDish } from '../helpers/seed'

vi.mock('../../src/photo/shrink', () => ({ shrinkPhoto: async () => fakeShrunkPhoto() }))

function OpenSheet({ dishId }: { dishId: string }) {
  const records = useRecords()
  const [isOpen, setOpen] = useState(true)
  const dish = records?.dishes.find(({ id }) => id === dishId)

  return dish ? <RecipeSourceSheet dish={dish} isOpen={isOpen} onClose={() => setOpen(false)} /> : null
}

function renderSheet(dishId: string) {
  render(
    <IonApp>
      <RecordsProvider>
        <OpenSheet dishId={dishId} />
      </RecordsProvider>
    </IonApp>,
  )
}

const sourceField = () => screen.findByRole('textbox', { name: 'קישור או כמה מילים' })

describe('the recipe source of a dish', () => {
  beforeEach(resetDb)
  stubObjectUrls()

  it('keeps what was written once the sheet is closed', async () => {
    const { dishId } = await seedDish("מג'דרה")

    renderSheet(dishId)
    fireEvent.change(await sourceField(), { target: { value: 'הספר של סבתא, עמוד 42' } })
    fireEvent.click(screen.getByRole('button', { name: 'סיום' }))

    await waitFor(async () => expect((await db.dishes.get(dishId))?.sourceText).toBe('הספר של סבתא, עמוד 42'))
  })

  it('opens a web address as a link outside the app', async () => {
    const { dishId } = await seedDish('שקשוקה')

    await db.dishes.update(dishId, { sourceText: 'https://example.com/shakshuka' })
    renderSheet(dishId)

    const link = await screen.findByRole('link', { name: 'פתיחת הקישור' })

    expect(link).toHaveAttribute('href', 'https://example.com/shakshuka')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('adds the recipe photo from one button that lets iOS offer camera or library', async () => {
    const { dishId } = await seedDish('עוף בתנור')

    renderSheet(dishId)
    await sourceField()

    expect(screen.getByLabelText('תמונה')).not.toHaveAttribute('capture')
    expect(screen.queryByText('צילום')).not.toBeInTheDocument()
    expect(screen.queryByText('מהגלריה')).not.toBeInTheDocument()
  })

  it('keeps a photo of the recipe on the dish', async () => {
    const { dishId } = await seedDish('עוף בתנור')

    renderSheet(dishId)
    await sourceField()
    fireEvent.change(screen.getByLabelText('תמונה'), { target: { files: [cameraPhoto()] } })

    await waitFor(async () => expect((await db.dishes.get(dishId))?.sourcePhotoId).toBeDefined())
    expect(await screen.findByRole('button', { name: 'הצגת התמונה' })).toBeInTheDocument()
  })

  it('puts the photo above one row with the photo button first and then the link', async () => {
    const { dishId } = await seedDish('שקשוקה')

    await setSourceText(dishId, 'https://example.com/shakshuka')
    await setSourcePhoto(dishId, fakeShrunkPhoto())
    renderSheet(dishId)

    const link = await screen.findByRole('link', { name: 'פתיחת הקישור' })
    const photoButton = screen.getByText('החלפת התמונה').closest('label')
    const buttonRow = link.parentElement
    const photoRow = screen.getByRole('button', { name: 'מחיקת התמונה' }).parentElement

    expect(photoButton?.parentElement).toBe(buttonRow)
    expect(buttonRow?.firstElementChild).toBe(photoButton)
    expect(photoRow?.compareDocumentPosition(link)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('deletes the recipe photo after asking in the same words as the message', async () => {
    const { dishId } = await seedDish('שקשוקה')

    await setSourcePhoto(dishId, fakeShrunkPhoto())
    renderSheet(dishId)

    const asked = alertShown()

    fireEvent.click(await screen.findByRole('button', { name: 'מחיקת התמונה' }))
    await asked
    expect(alertHeader()).toBe('למחוק את התמונה?')
    expect(alertMessage()).toBe('התמונה תימחק מהטלפון.')
    clickAlertButton('מחיקה')

    await waitFor(async () => expect((await db.dishes.get(dishId))?.sourcePhotoId).toBeUndefined())
    expect(await screen.findByLabelText('תמונה')).toBeInTheDocument()
  })

  it('replaces the recipe photo from the same button and drops the old one', async () => {
    const { dishId } = await seedDish('עוף בתנור')

    renderSheet(dishId)
    await sourceField()
    fireEvent.change(screen.getByLabelText('תמונה'), { target: { files: [cameraPhoto()] } })

    const replaceInput = await screen.findByLabelText('החלפת התמונה')
    const firstId = (await db.dishes.get(dishId))?.sourcePhotoId

    if (!firstId) {
      throw new Error('the first recipe photo was not kept')
    }

    fireEvent.change(replaceInput, { target: { files: [cameraPhoto()] } })

    await waitFor(async () => {
      const secondId = (await db.dishes.get(dishId))?.sourcePhotoId

      expect(secondId).toBeDefined()
      expect(secondId).not.toBe(firstId)
    })
    expect(await db.photos.get(firstId)).toBeUndefined()
  })
})
