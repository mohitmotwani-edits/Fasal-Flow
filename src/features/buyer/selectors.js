import { units } from '@/features/office/demoData'
export const categoryOptions = [
  'Vegetables',
  'Grains',
  'Fruits',
  'Other produce',
]
export function categoryOf(listing) {
  if (categoryOptions.includes(listing.category)) return listing.category
  const crop = listing.crop.toLowerCase()
  if (
    /tomato|capsicum|pepper|potato|onion|okra|brinjal|eggplant|cabbage|cauliflower|carrot|radish|spinach|cucumber|pea\b|bean|gourd|garlic|chilli|lettuce/.test(
      crop,
    )
  )
    return 'Vegetables'
  if (/wheat|rice|maize|corn|millet|barley|oat|sorghum|paddy/.test(crop))
    return 'Grains'
  if (
    /apple|banana|mango|orange|grape|guava|papaya|melon|pomegranate|lemon/.test(
      crop,
    )
  )
    return 'Fruits'
  return 'Other produce'
}
export const quantityKg = (listing) => listing.quantity * units[listing.unit]
export const pricePerKg = (listing) => listing.price / units[listing.unit]
export const listingHref = (id) => '#/buyer/produce/' + encodeURIComponent(id)
export const emptyFilters = {
  search: '',
  category: 'All',
  location: '',
  minPrice: '',
  maxPrice: '',
  minQuantity: '',
  availability: 'Active',
  sort: 'newest',
}
export function selectProduce(listings, filters) {
  const search = filters.search.trim().toLowerCase(),
    location = filters.location.trim().toLowerCase()
  const result = listings.filter(
    (lot) =>
      (!search ||
        (lot.crop + ' ' + lot.variety).toLowerCase().includes(search)) &&
      (filters.category === 'All' || categoryOf(lot) === filters.category) &&
      (!location || lot.location.toLowerCase().includes(location)) &&
      (filters.availability === 'All' || lot.status === filters.availability) &&
      (filters.minPrice === '' ||
        pricePerKg(lot) >= Number(filters.minPrice)) &&
      (filters.maxPrice === '' ||
        pricePerKg(lot) <= Number(filters.maxPrice)) &&
      (filters.minQuantity === '' ||
        quantityKg(lot) >= Number(filters.minQuantity)),
  )
  return result.sort((a, b) => {
    if (filters.sort === 'price') return pricePerKg(a) - pricePerKg(b)
    if (filters.sort === 'quantity') return quantityKg(b) - quantityKg(a)
    if (!a.createdAt && !b.createdAt) return 0
    if (!a.createdAt) return 1
    if (!b.createdAt) return -1
    return new Date(b.createdAt) - new Date(a.createdAt)
  })
}
export function validateRequirement(draft) {
  const errors = {}
  if (!draft.crop.trim()) errors.crop = 'Enter the crop you want to source.'
  if (!draft.location.trim())
    errors.location = 'Enter a preferred village, city or state.'
  for (const field of ['quantity', 'price'])
    if (
      (field !== 'price' || (draft.price !== '' && draft.price != null)) &&
      (!Number.isFinite(Number(draft[field])) ||
        Number(draft[field]) <= 0 ||
        Number(draft[field]) > (field === 'quantity' ? 1e9 : 1e7))
    )
      errors[field] =
        'Enter a positive ' +
        (field === 'quantity'
          ? 'quantity up to 1,000,000,000.'
          : 'price up to 10,000,000.')
  if (!Object.hasOwn(units, draft.unit)) errors.unit = 'Choose a quantity unit.'
  const date = draft.requiredDate
  if (
    !date ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(Date.parse(date)) ||
    new Date(date + 'T12:00:00').toISOString().slice(0, 10) !== date
  )
    errors.requiredDate = 'Choose a valid required date.'
  else if (date < new Date().toLocaleDateString('en-CA'))
    errors.requiredDate = 'Choose today or a future date.'
  if (draft.notes.length > 1500)
    errors.notes = 'Keep additional requirements within 1,500 characters.'
  return errors
}
