import { IonApp } from '@ionic/react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RecipeSourceSheet } from '../../src/components/RecipeSourceSheet'
import { db } from '../../src/data/db'
import { useRecords } from '../../src/data/hooks'
import { RecordsProvider } from '../../src/data/RecordsProvider'
import { resetDb } from '../helpers/db'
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

  it('keeps a photo of the recipe on the dish', async () => {
    const { dishId } = await seedDish('עוף בתנור')

    renderSheet(dishId)
    await sourceField()
    fireEvent.change(screen.getByLabelText('מהגלריה'), { target: { files: [cameraPhoto()] } })

    await waitFor(async () => expect((await db.dishes.get(dishId))?.sourcePhotoId).toBeDefined())
    expect(await screen.findByRole('button', { name: 'הצגת התמונה' })).toBeInTheDocument()
  })
})
