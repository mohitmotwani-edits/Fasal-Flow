import { fallbackPhoto } from '@/assets/photos'

export { units } from '@/services/marketUnits'
export const samplePhotos = [
  {
    name: 'Tomatoes',
    value: 'sample:tomatoes',
    src: fallbackPhoto('tomatoes'),
  },
  {
    name: 'Capsicum',
    value: 'sample:capsicum',
    src: fallbackPhoto('capsicum'),
  },
  { name: 'Wheat', value: 'sample:wheat', src: fallbackPhoto('wheat') },
]
export const profiles = {
  farmer: {
    name: 'Harjit Singh',
    location: 'Ambala, Haryana',
    description: 'Vegetable grower',
  },
  buyer: {
    name: 'Meera Shah',
    location: 'Jaipur, Rajasthan',
    description: 'Wholesale buyer',
  },
}
export const seedListings = [
  {
    id: 'demo-tomatoes',
    crop: 'Fresh Tomatoes',
    variety: 'Hybrid',
    quantity: 500,
    unit: 'kg',
    price: 15,
    harvestDate: '2026-11-28',
    location: 'Ambala, Haryana',
    quality: 'Hand-picked, firm fruit. Sorted and packed in reusable crates.',
    photos: [samplePhotos[0].value],
    status: 'Active',
    sample: true,
    revision: 'seed-tomatoes',
  },
  {
    id: 'demo-capsicum',
    crop: 'Green Capsicum',
    variety: 'Indra',
    quantity: 200,
    unit: 'kg',
    price: 30,
    harvestDate: '2026-11-29',
    location: 'Ambala, Haryana',
    quality: 'Uniform green peppers. Available for collection at the farm.',
    photos: [samplePhotos[1].value],
    status: 'Active',
    sample: true,
    revision: 'seed-capsicum',
  },
  {
    id: 'demo-wheat',
    crop: 'Wheat',
    variety: 'Sharbati',
    quantity: 12,
    unit: 'quintal',
    price: 2400,
    harvestDate: '2026-11-20',
    location: 'Ambala, Haryana',
    quality: 'Cleaned grain, stored dry in sacks.',
    photos: [samplePhotos[2].value],
    status: 'Sold',
    sample: true,
    revision: 'seed-wheat',
  },
]
export const formatNumber = (value) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value)
export const formatDate = (value) =>
  new Date(value + 'T12:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
export const priceLabel = (listing) =>
  '₹' + formatNumber(listing.price) + '/' + listing.unit
