import { units } from '@/features/office/demoData'
export const emptyBuyer = () => ({
  savedIds: [],
  recentIds: [],
  requirements: [],
})
const text = (value) => typeof value === 'string'
const idList = (value) =>
  Array.isArray(value) &&
  value.every(text) &&
  new Set(value).size === value.length
const validUnit = (value) => Object.hasOwn(units, value)
const validDate = (value) =>
  text(value) &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value))
export function validBuyer(buyer) {
  return (
    buyer &&
    idList(buyer.savedIds) &&
    idList(buyer.recentIds) &&
    Array.isArray(buyer.requirements) &&
    buyer.requirements.every(
      (item) =>
        item &&
        ['id', 'crop', 'location', 'notes', 'createdAt'].every((key) =>
          text(item[key]),
        ) &&
        item.crop.trim() &&
        item.location.trim() &&
        Number.isFinite(item.quantity) &&
        item.quantity > 0 &&
        (item.price === null ||
          (Number.isFinite(item.price) && item.price > 0)) &&
        validUnit(item.unit) &&
        validDate(item.requiredDate),
    )
  )
}
