import {
  migrateConnections,
  validateEnquiry,
  assertTransition,
  validEnquiry,
} from '@/services/enquiries'
import { useSyncExternalStore } from 'react'
import { seedListings, profiles, units } from './demoData'
import { emptyBuyer, validBuyer } from '@/features/buyer/buyerSchema'
import { validateRequirement } from '@/features/buyer/selectors'

const key = 'fasalflow.office.v1'
const listeners = new Set()
const initial = () =>
  migrateConnections({
    version: 1,
    buyer: emptyBuyer(),
    role: null,
    listings: structuredClone(seedListings),
    profiles: structuredClone(profiles),
  })
const validPhoto = (photo) =>
  typeof photo === 'string' &&
  (/^sample:(tomatoes|capsicum|wheat)$/.test(photo) ||
    photo.startsWith('/assets/') ||
    photo.startsWith('/src/assets/') ||
    /^data:image\/(jpeg|png|webp);base64,/.test(photo))
const validListing = (item) =>
  item &&
  typeof item.id === 'string' &&
  typeof item.revision === 'string' &&
  ['crop', 'variety', 'location', 'quality', 'harvestDate'].every(
    (field) => typeof item[field] === 'string',
  ) &&
  item.crop.trim() &&
  item.location.trim() &&
  /^\d{4}-\d{2}-\d{2}$/.test(item.harvestDate) &&
  Number.isFinite(item.quantity) &&
  item.quantity > 0 &&
  Number.isFinite(item.price) &&
  item.price > 0 &&
  Object.hasOwn(units, item.unit) &&
  ['Active', 'Sold'].includes(item.status) &&
  Array.isArray(item.photos) &&
  item.photos.length > 0 &&
  item.photos.length <= 4 &&
  item.photos.every(validPhoto)
function read() {
  const raw = localStorage.getItem(key)
  if (!raw) return initial()
  const parsed = JSON.parse(raw)
  if (
    parsed.version !== 1 ||
    ![null, 'farmer', 'buyer'].includes(parsed.role) ||
    !Array.isArray(parsed.listings) ||
    !parsed.listings.every(validListing) ||
    new Set(parsed.listings.map((item) => item.id)).size !==
      parsed.listings.length ||
    !['farmer', 'buyer'].every(
      (role) =>
        parsed.profiles?.[role] &&
        ['name', 'location', 'description'].every(
          (field) => typeof parsed.profiles[role][field] === 'string',
        ),
    )
  ) {
    throw new Error('Saved demo data could not be read.')
  }
  parsed.buyer ??= emptyBuyer()
  migrateConnections(parsed)
  if (!validBuyer(parsed.buyer))
    throw new Error('Saved buyer data could not be read.')
  return parsed
}
let warning = ''
let state
try {
  state = read()
} catch {
  state = initial()
  warning =
    'Saved demo data is unavailable. You are viewing a temporary sample session. Saving requires available, valid browser storage.'
}
const emit = () => listeners.forEach((listener) => listener())
function commit(transform) {
  let latest, originalRaw
  try {
    originalRaw = localStorage.getItem(key)
    latest = read()
  } catch {
    throw new Error(
      'Browser storage is unavailable or contains invalid demo data. Your changes have not been saved. Try a browser with storage enabled or clear the FasalFlow demo data in your browser settings.',
    )
  }
  const next = transform(latest)
  if (localStorage.getItem(key) !== originalRaw)
    throw new Error(
      'Demo data changed in another tab. Review the latest data and try again.',
    )
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    throw new Error(
      'This change could not be saved. Browser storage may be full or disabled. Try fewer or smaller photos. Your existing listings are unchanged.',
    )
  }
  state = next
  warning = ''
  emit()
}
window.addEventListener('storage', (event) => {
  if (event.key !== key && event.key !== null) return
  try {
    state = read()
    warning = ''
  } catch {
    warning =
      'Demo data changed in another tab and could not be read. Reload before editing.'
    state = { ...state }
  }
  emit()
})
export function useOffice() {
  const data = useSyncExternalStore(
    (callback) => {
      listeners.add(callback)
      return () => listeners.delete(callback)
    },
    () => state,
  )
  return { ...data, warning }
}
export const chooseRole = (role) => commit((data) => ({ ...data, role }))
export const leaveDemo = () => commit((data) => ({ ...data, role: null }))
export function saveListing(draft, original) {
  commit((data) => {
    if (data.role !== 'farmer')
      throw new Error(
        'Choose the Farmer Demo before changing harvest listings.',
      )
    const previous =
      original && data.listings.find((item) => item.id === original.id)
    if (original && (!previous || previous.revision !== original.revision))
      throw new Error(
        'This listing changed or was deleted in another tab. Return to My Harvest and reopen it before editing.',
      )
    const listing = {
      ...draft,
      id: previous?.id || crypto.randomUUID(),
      revision: crypto.randomUUID(),
      status: previous?.status || 'Active',
      sample: previous?.sample || false,
      createdAt: previous ? previous.createdAt : new Date().toISOString(),
      sellerName: previous?.sellerName || data.profiles.farmer.name,
      farmerId: previous?.farmerId || data.profiles.farmer.id,
    }
    if (!validListing(listing))
      throw new Error(
        'Please check the listing fields and add at least one crop photo.',
      )
    return {
      ...data,
      listings: previous
        ? data.listings.map((item) => (item.id === listing.id ? listing : item))
        : [listing, ...data.listings],
    }
  })
}
export function changeListing(id, action) {
  commit((data) => {
    if (data.role !== 'farmer')
      throw new Error(
        'Choose the Farmer Demo before changing harvest listings.',
      )
    if (!data.listings.some((item) => item.id === id))
      throw new Error('This listing has already been removed.')
    return {
      ...data,
      buyer:
        action === 'delete'
          ? {
              ...data.buyer,
              savedIds: data.buyer.savedIds.filter((item) => item !== id),
              recentIds: data.buyer.recentIds.filter((item) => item !== id),
            }
          : data.buyer,
      listings:
        action === 'delete'
          ? data.listings.filter((item) => item.id !== id)
          : data.listings.map((item) =>
              item.id === id
                ? { ...item, status: 'Sold', revision: crypto.randomUUID() }
                : item,
            ),
    }
  })
}
export function saveProfile(role, profile) {
  if (!profile.name.trim() || !profile.location.trim())
    throw new Error('Enter a name and location.')
  commit((data) => ({
    ...data,
    profiles: {
      ...data.profiles,
      [role]: { ...profile, id: data.profiles[role].id },
    },
  }))
}

function buyerCommit(transform) {
  commit((data) => {
    if (data.role !== 'buyer')
      throw new Error(
        'Choose the Buyer Demo before updating your procurement desk.',
      )
    return { ...data, buyer: transform(data.buyer, data) }
  })
}
export function saveProduce(id, saved) {
  buyerCommit((buyer, data) => {
    if (saved && !data.listings.some((item) => item.id === id))
      throw new Error('This listing is no longer available.')
    return {
      ...buyer,
      savedIds: saved
        ? [...new Set([...buyer.savedIds, id])]
        : buyer.savedIds.filter((item) => item !== id),
    }
  })
}
export function recordViewed(id) {
  try {
    buyerCommit((buyer, data) => {
      if (!data.listings.some((item) => item.id === id)) return buyer
      return {
        ...buyer,
        recentIds: [id, ...buyer.recentIds.filter((item) => item !== id)].slice(
          0,
          8,
        ),
      }
    })
  } catch (error) {
    warning = 'Recently viewed history could not be saved. ' + error.message
    state = { ...state }
    emit()
  }
}
export function addRequirement(draft) {
  const errors = validateRequirement(draft)
  if (Object.keys(errors).length) throw new Error(Object.values(errors)[0])
  buyerCommit((buyer, data) => ({
    ...buyer,
    requirements: [
      {
        ...draft,
        id: crypto.randomUUID(),
        buyerId: data.profiles.buyer.id,
        crop: draft.crop.trim(),
        location: draft.location.trim(),
        quantity: Number(draft.quantity),
        price:
          draft.price === '' || draft.price == null
            ? null
            : Number(draft.price),
        notes: draft.notes.trim(),
        createdAt: new Date().toISOString(),
      },
      ...buyer.requirements,
    ],
  }))
}
export function removeRequirement(id) {
  buyerCommit((buyer) => ({
    ...buyer,
    requirements: buyer.requirements.filter((item) => item.id !== id),
  }))
}

function requireBuyer(data) {
  if (data.role !== 'buyer')
    throw new Error('Choose the Buyer Demo before submitting an enquiry.')
}
export function saveEnquiryDraft(
  listingId,
  input,
  requestId,
  expectedRevision,
) {
  const draft =
    typeof input === 'string'
      ? { message: input, quantity: '', offeredPrice: '' }
      : input
  commit((data) => {
    requireBuyer(data)
    const listing = data.listings.find((item) => item.id === listingId)
    const errors = validateEnquiry(draft, listing)
    if (!draft.quantity) delete errors.quantity
    if (Object.keys(errors).length) throw new Error(Object.values(errors)[0])
    const previous = data.enquiries.find(
      (item) =>
        item.listingId === listingId &&
        item.buyerId === data.profiles.buyer.id &&
        item.status === 'Draft',
    )
    if (
      requestId &&
      data.enquiries.some(
        (item) => item.id === requestId && item.status !== 'Draft',
      )
    )
      throw new Error(
        'This enquiry has already been submitted. Review it in My Enquiries.',
      )
    if (requestId && previous && previous.id !== requestId)
      throw new Error(
        'A draft for this harvest was saved in another tab. Reopen it before saving.',
      )
    if (
      previous &&
      expectedRevision !== undefined &&
      previous.revision !== expectedRevision
    )
      throw new Error(
        'This draft changed in another tab. Reopen the enquiry before saving.',
      )
    const now = new Date().toISOString()
    const item = {
      id: previous?.id || requestId || crypto.randomUUID(),
      listingId,
      crop: listing.crop,
      buyerId: data.profiles.buyer.id,
      farmerId: listing.farmerId,
      buyerName: data.profiles.buyer.name,
      farmerName: listing.sellerName || data.profiles.farmer.name,
      quantity: draft.quantity ? Number(draft.quantity) : null,
      unit: listing.unit,
      offeredPrice:
        draft.offeredPrice === '' || draft.offeredPrice == null
          ? null
          : Number(draft.offeredPrice),
      message: draft.message.trim(),
      status: 'Draft',
      createdAt: previous?.createdAt || now,
      updatedAt: now,
      revision: crypto.randomUUID(),
      history: previous?.history || [{ status: 'Draft', at: now }],
    }
    if (!validEnquiry(item))
      throw new Error('Please review the enquiry draft fields.')
    return {
      ...data,
      enquiries: previous
        ? data.enquiries.map((entry) =>
            entry.id === previous.id ? item : entry,
          )
        : [item, ...data.enquiries],
    }
  })
}
export function submitEnquiry(
  listingId,
  draft,
  requestId,
  listingRevision,
  draftRevision,
) {
  let savedId
  commit((data) => {
    requireBuyer(data)
    const previous = data.enquiries.find((item) => item.id === requestId)
    if (
      previous &&
      (previous.buyerId !== data.profiles.buyer.id ||
        previous.listingId !== listingId)
    )
      throw new Error(
        'This enquiry reference belongs to a different connection.',
      )
    if (previous && previous.status !== 'Draft') {
      if (
        previous.buyerId !== data.profiles.buyer.id ||
        previous.listingId !== listingId
      )
        throw new Error('This enquiry reference is already in use.')
      savedId = previous.id
      return data
    }
    if (previous && previous.revision !== draftRevision)
      throw new Error(
        'This draft changed in another tab. Reopen it before submitting.',
      )
    const listing = data.listings.find((item) => item.id === listingId)
    const errors = validateEnquiry(draft, listing)
    if (Object.keys(errors).length) throw new Error(Object.values(errors)[0])
    if (listing.revision !== listingRevision)
      throw new Error(
        'The harvest details changed. Close this form and reopen it to review the current quantity and price.',
      )
    if (!data.profiles.buyer.name.trim())
      throw new Error('Add a buyer display name in your profile first.')
    const now = new Date().toISOString()
    const item = {
      id: requestId,
      listingId,
      crop: listing.crop,
      buyerId: data.profiles.buyer.id,
      farmerId: listing.farmerId,
      buyerName: data.profiles.buyer.name,
      farmerName: listing.sellerName || data.profiles.farmer.name,
      quantity: Number(draft.quantity),
      unit: listing.unit,
      offeredPrice:
        draft.offeredPrice === '' || draft.offeredPrice == null
          ? null
          : Number(draft.offeredPrice),
      message: draft.message.trim(),
      status: 'New',
      createdAt: now,
      updatedAt: now,
      revision: crypto.randomUUID(),
      history: [...(previous?.history || []), { status: 'New', at: now }],
    }
    if (!validEnquiry(item))
      throw new Error('Please review the enquiry fields.')
    savedId = item.id
    return {
      ...data,
      enquiries: [
        item,
        ...data.enquiries.filter((entry) => entry.id !== requestId),
      ],
    }
  })
  return savedId
}
export function changeEnquiryStatus(id, status, revision) {
  commit((data) => {
    const enquiry = data.enquiries.find((item) => item.id === id)
    if (
      data.role !== 'farmer' ||
      !enquiry ||
      enquiry.farmerId !== data.profiles.farmer.id
    )
      throw new Error('This enquiry is unavailable to this farmer account.')
    const listing = data.listings.find((item) => item.id === enquiry.listingId)
    assertTransition(enquiry, status, listing, revision)
    const now = new Date().toISOString()
    return {
      ...data,
      enquiries: data.enquiries.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              updatedAt: now,
              revision: crypto.randomUUID(),
              history: [...item.history, { status, at: now }],
            }
          : item,
      ),
    }
  })
}
export function removeEnquiry(id) {
  commit((data) => {
    requireBuyer(data)
    const entry = data.enquiries.find(
      (item) => item.id === id && item.buyerId === data.profiles.buyer.id,
    )
    if (!entry || entry.status !== 'Draft')
      throw new Error(
        'Only your unsent drafts can be removed. Submitted enquiries retain their history.',
      )
    return {
      ...data,
      enquiries: data.enquiries.filter((item) => item.id !== id),
    }
  })
}
