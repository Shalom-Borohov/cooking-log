import { render, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { DECORATIVE_IMAGE, Thumbnail } from '../../src/components/Thumbnail'
import { db } from '../../src/data/db'
import { resetDb } from '../helpers/db'
import { recordObjectUrls } from '../helpers/photo'

const THUMBNAIL_CLASS = 'tile'

const FIRST_BYTES = [1]

const SECOND_BYTES = [2]

describe('a thumbnail whose photo is replaced', () => {
  const bytesByUrl = recordObjectUrls()

  beforeEach(async () => {
    await resetDb()
    await db.thumbnails.bulkAdd([
      { id: 'first-photo', bytes: new Uint8Array(FIRST_BYTES).buffer },
      { id: 'second-photo', bytes: new Uint8Array(SECOND_BYTES).buffer },
    ])
  })

  it('shows the new photo, not the bytes of the old one', async () => {
    const view = render(<Thumbnail photoId="first-photo" alt={DECORATIVE_IMAGE} className={THUMBNAIL_CLASS} />)
    const shownUrl = () => view.container.querySelector('img')?.src

    await waitFor(() => expect(shownUrl()).toBeTruthy())

    const firstUrl = shownUrl()

    view.rerender(<Thumbnail photoId="second-photo" alt={DECORATIVE_IMAGE} className={THUMBNAIL_CLASS} />)
    await waitFor(() => {
      expect(shownUrl()).toBeTruthy()
      expect(shownUrl()).not.toBe(firstUrl)
    })

    const shown = [...bytesByUrl].find(([url]) => url === shownUrl())

    expect(await shown?.[1]).toEqual(SECOND_BYTES)
  })
})
