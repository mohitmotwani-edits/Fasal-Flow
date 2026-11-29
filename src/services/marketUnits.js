export const units = { kg: 1, quintal: 100, tonne: 1000 }
export function perKilogram(amount, unit) {
  return Number.isFinite(amount) && amount >= 0 && Object.hasOwn(units, unit)
    ? amount / units[unit]
    : null
}
export function kilograms(amount, unit) {
  return Number.isFinite(amount) && amount > 0 && Object.hasOwn(units, unit)
    ? amount * units[unit]
    : null
}
