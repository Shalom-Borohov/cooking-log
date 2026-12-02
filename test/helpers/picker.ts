import { within } from '@testing-library/react'

export function pickerSheet() {
  const sheet = document.querySelector<HTMLElement>('ion-modal.dish-picker')

  if (!sheet) {
    throw new Error('the dish picker is not open')
  }

  return sheet
}

export const pickerSearch = () => within(pickerSheet()).getByRole('searchbox', { name: 'שם התבשיל' })

export const pickerButton = (name: string | RegExp) => within(pickerSheet()).findByRole('button', { name })
