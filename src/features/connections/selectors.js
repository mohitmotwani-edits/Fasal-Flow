import { rankMatches } from '@/services/matching'
import { visibleEnquiries, activeStatuses } from '@/services/enquiries'
export function selectMatches(data, role) {
  const today = new Date().toLocaleDateString('en-CA')
  const requirements = data.buyer.requirements.filter(
    (item) =>
      item.buyerId === data.profiles.buyer.id && item.requiredDate >= today,
  )
  const listings = data.listings.filter(
    (item) =>
      item.status === 'Active' &&
      (role !== 'farmer' || item.farmerId === data.profiles.farmer.id),
  )
  return rankMatches(listings, requirements)
}
export function activeEnquiries(data, role) {
  return visibleEnquiries(data, role).filter((item) =>
    activeStatuses.includes(item.status),
  )
}
export const timestamp = (value) =>
  new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
