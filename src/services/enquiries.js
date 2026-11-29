import { units } from './marketUnits.js'
export const demoIds = { farmer: 'farmer-demo', buyer: 'buyer-demo' }
export const transitions = {
  Draft: [],
  New: ['Accepted', 'Declined', 'Negotiating', 'Closed'],
  Negotiating: ['Accepted', 'Declined', 'Closed'],
  Accepted: ['Closed'],
  Declined: ['Closed'],
  Closed: [],
}
export const activeStatuses = ['New', 'Negotiating', 'Accepted']
export function validateEnquiry(draft, listing) {
  const errors = {}
  if (!listing || listing.status !== 'Active')
    errors.form = 'This listing is sold or no longer available for enquiries.'
  const quantity = Number(draft.quantity)
  if (!Number.isFinite(quantity) || quantity <= 0)
    errors.quantity = 'Requested quantity must be greater than zero.'
  else if (listing && quantity > listing.quantity)
    errors.quantity =
      'Requested quantity cannot exceed ' +
      listing.quantity +
      ' ' +
      listing.unit +
      ' available.'
  if (
    draft.offeredPrice !== '' &&
    draft.offeredPrice !== null &&
    draft.offeredPrice !== undefined &&
    (!Number.isFinite(Number(draft.offeredPrice)) ||
      Number(draft.offeredPrice) < 0)
  )
    errors.offeredPrice =
      'Offered price must be zero or greater, or left blank.'
  if (
    typeof draft.message !== 'string' ||
    !draft.message.trim() ||
    draft.message.length > 1500
  )
    errors.message = 'Enter a message of up to 1,500 characters.'
  return errors
}
export function assertTransition(enquiry, next, listing, revision) {
  if (enquiry.revision !== revision)
    throw new Error(
      'This enquiry changed in another tab. Review its latest status before trying again.',
    )
  if (!transitions[enquiry.status]?.includes(next))
    throw new Error(
      'This status change is not available. Review the current enquiry status.',
    )
  if (['Accepted', 'Negotiating'].includes(next)) {
    if (!listing || listing.status !== 'Active')
      throw new Error(
        'This harvest is sold or deleted. You can decline or close the enquiry.',
      )
    if (listing.unit !== enquiry.unit || enquiry.quantity > listing.quantity)
      throw new Error(
        'The available quantity or unit has changed. Review this request with the buyer before proceeding.',
      )
  }
}
export function visibleEnquiries(data, role) {
  return data.enquiries.filter((item) =>
    role === 'farmer'
      ? item.farmerId === data.profiles.farmer.id && item.status !== 'Draft'
      : item.buyerId === data.profiles.buyer.id,
  )
}
export function validEnquiry(item) {
  if (
    !item ||
    ![
      'id',
      'listingId',
      'crop',
      'buyerId',
      'farmerId',
      'buyerName',
      'farmerName',
      'message',
      'createdAt',
      'updatedAt',
      'revision',
    ].every((key) => typeof item[key] === 'string') ||
    !item.id ||
    !item.message.trim() ||
    !Object.hasOwn(transitions, item.status) ||
    !Object.hasOwn(units, item.unit)
  )
    return false
  if (
    !Number.isFinite(Date.parse(item.createdAt)) ||
    !Number.isFinite(Date.parse(item.updatedAt))
  )
    return false
  if (
    item.status !== 'Draft' &&
    (!Number.isFinite(item.quantity) || item.quantity <= 0)
  )
    return false
  if (
    item.status === 'Draft' &&
    item.quantity !== null &&
    (!Number.isFinite(item.quantity) || item.quantity <= 0)
  )
    return false
  return (
    (item.offeredPrice === null ||
      (Number.isFinite(item.offeredPrice) && item.offeredPrice >= 0)) &&
    Array.isArray(item.history) &&
    item.history.length > 0 &&
    item.history.at(-1)?.status === item.status &&
    item.history.every(
      (event) =>
        event &&
        Object.hasOwn(transitions, event.status) &&
        Number.isFinite(Date.parse(event.at)),
    )
  )
}
export function migrateConnections(data) {
  for (const role of ['farmer', 'buyer'])
    data.profiles[role].id ??= demoIds[role]
  if (
    !['farmer', 'buyer'].every(
      (role) =>
        typeof data.profiles[role].id === 'string' &&
        data.profiles[role].id.trim(),
    ) ||
    data.profiles.farmer.id === data.profiles.buyer.id
  )
    throw new Error('Invalid demo identity data.')
  data.listings = data.listings.map((item) => ({
    ...item,
    farmerId: item.farmerId || data.profiles.farmer.id,
  }))
  data.buyer.requirements = data.buyer.requirements.map((item) => ({
    ...item,
    buyerId: item.buyerId || data.profiles.buyer.id,
  }))
  if (data.enquiries === undefined) data.enquiries = []
  if (!Array.isArray(data.enquiries)) throw new Error('Invalid enquiry data.')
  if (Object.hasOwn(data.buyer, 'enquiries')) {
    if (!Array.isArray(data.buyer.enquiries))
      throw new Error('Invalid legacy draft data.')
    const drafts = data.buyer.enquiries.map((draft) => {
      if (
        !draft ||
        draft.status !== 'Draft' ||
        typeof draft.id !== 'string' ||
        typeof draft.message !== 'string' ||
        !draft.message.trim()
      )
        throw new Error('Invalid legacy draft data.')
      const listing = data.listings.find((item) => item.id === draft.listingId)
      return {
        ...draft,
        status: 'Draft',
        buyerId: data.profiles.buyer.id,
        farmerId: listing?.farmerId || data.profiles.farmer.id,
        buyerName: data.profiles.buyer.name,
        farmerName: listing?.sellerName || data.profiles.farmer.name,
        unit: listing?.unit || 'kg',
        quantity: null,
        offeredPrice: null,
        updatedAt: draft.createdAt,
        revision: 'legacy-' + draft.id,
        history: [{ status: 'Draft', at: draft.createdAt }],
      }
    })
    data.enquiries = [...data.enquiries, ...drafts]
    delete data.buyer.enquiries
  }
  if (
    !data.enquiries.every(validEnquiry) ||
    new Set(data.enquiries.map((item) => item.id)).size !==
      data.enquiries.length
  )
    throw new Error('Invalid saved enquiry data.')
  return data
}
