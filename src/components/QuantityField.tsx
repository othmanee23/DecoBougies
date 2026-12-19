'use client'

import { useId } from 'react'

export function quantityIsValid(value: string, maximum: number): boolean {
  return /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= maximum
}

export function QuantityField({ value, maximum, productName, onChange }: {
  value: string
  maximum: number
  productName: string
  onChange: (value: string) => void
}) {
  const id = useId()
  const valid = quantityIsValid(value, maximum)
  return <div className="shop-quantity">
    <label htmlFor={id}>Quantité</label>
    <div className="shop-quantity-controls">
      <button type="button" aria-label={`Diminuer la quantité de ${productName}`} disabled={!valid || Number(value) <= 1} onClick={() => onChange(String(Number(value) - 1))}>−</button>
      <input id={id} aria-label={`Quantité ${productName}`} type="number" inputMode="numeric" min="1" max={maximum} step="1" value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={!valid} aria-describedby={!valid ? `${id}-error` : undefined}/>
      <button type="button" aria-label={`Augmenter la quantité de ${productName}`} disabled={!valid || Number(value) >= maximum} onClick={() => onChange(String(Number(value) + 1))}>+</button>
    </div>
    {!valid && <p id={`${id}-error`} className="shop-field-error" role="status">Saisissez un nombre entier de 1 à {maximum}.</p>}
  </div>
}
