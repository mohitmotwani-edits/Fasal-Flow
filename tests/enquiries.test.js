import test from 'node:test'
import assert from 'node:assert/strict'
import {
  validateEnquiry,
  assertTransition,
  migrateConnections,
  validEnquiry,
  visibleEnquiries,
} from '../src/services/enquiries.js'
const listing = {
  id: 'lot',
  crop: 'Tomatoes',
  quantity: 500,
  unit: 'kg',
  status: 'Active',
  sellerName: 'Farmer demo',
}
const request = {
  quantity: '300',
  offeredPrice: '',
  message: 'Please confirm crate packing.',
}
const enquiry = {
  id: 'e1',
  listingId: 'lot',
  crop: 'Tomatoes',
  buyerId: 'buyer-demo',
  farmerId: 'farmer-demo',
  buyerName: 'Buyer demo',
  farmerName: 'Farmer demo',
  quantity: 300,
  unit: 'kg',
  offeredPrice: null,
  message: request.message,
  createdAt: '2026-11-30T10:00:00Z',
  updatedAt: '2026-11-30T10:00:00Z',
  revision: 'one',
  status: 'New',
  history: [{ status: 'New', at: '2026-11-30T10:00:00Z' }],
}
test('submission validates quantity limits, optional non-negative offer and message', () => {
  assert.deepEqual(validateEnquiry(request, listing), {})
  for (const quantity of ['', 0, -1, 501, 'NaN', Infinity])
    assert.ok(validateEnquiry({ ...request, quantity }, listing).quantity)
  assert.ok(
    validateEnquiry({ ...request, offeredPrice: -1 }, listing).offeredPrice,
  )
  assert.equal(
    validateEnquiry({ ...request, offeredPrice: 0 }, listing).offeredPrice,
    undefined,
  )
  assert.ok(validateEnquiry({ ...request, message: '  ' }, listing).message)
  assert.ok(validateEnquiry(request, { ...listing, status: 'Sold' }).form)
  assert.ok(validateEnquiry(request, undefined).form)
})
test('state transitions, stale revisions and terminal states are enforced', () => {
  for (const state of ['Accepted', 'Declined', 'Negotiating', 'Closed'])
    assert.doesNotThrow(() => assertTransition(enquiry, state, listing, 'one'))
  assert.doesNotThrow(() =>
    assertTransition(
      { ...enquiry, status: 'Negotiating' },
      'Accepted',
      listing,
      'one',
    ),
  )
  assert.doesNotThrow(() =>
    assertTransition(
      { ...enquiry, status: 'Accepted' },
      'Closed',
      listing,
      'one',
    ),
  )
  assert.throws(
    () =>
      assertTransition({ ...enquiry, status: 'Closed' }, 'New', listing, 'one'),
    /not available/,
  )
  assert.throws(
    () => assertTransition(enquiry, 'Accepted', listing, 'stale'),
    /another tab/,
  )
  assert.throws(
    () =>
      assertTransition(
        enquiry,
        'Accepted',
        { ...listing, quantity: 200 },
        'one',
      ),
    /quantity or unit/,
  )
})
test('sold and deleted lots prevent acceptance/negotiation but allow closing history', () => {
  assert.throws(
    () =>
      assertTransition(
        enquiry,
        'Accepted',
        { ...listing, status: 'Sold' },
        'one',
      ),
    /sold or deleted/,
  )
  assert.throws(
    () => assertTransition(enquiry, 'Negotiating', null, 'one'),
    /sold or deleted/,
  )
  assert.doesNotThrow(() => assertTransition(enquiry, 'Closed', null, 'one'))
  assert.doesNotThrow(() => assertTransition(enquiry, 'Declined', null, 'one'))
})
test('Phase 3 drafts migrate once into the common enquiry collection without being submitted', () => {
  const state = {
    profiles: {
      farmer: { name: 'Farmer demo' },
      buyer: { name: 'Buyer demo' },
    },
    listings: [listing],
    buyer: {
      requirements: [{ id: 'r' }],
      savedIds: ['lot'],
      recentIds: [],
      enquiries: [
        {
          id: 'legacy',
          listingId: 'lot',
          crop: 'Tomatoes',
          status: 'Draft',
          message: 'Old saved message',
          createdAt: '2026-11-30T10:00:00Z',
        },
      ],
    },
  }
  migrateConnections(state)
  assert.equal(state.enquiries.length, 1)
  assert.equal(state.enquiries[0].status, 'Draft')
  assert.equal(state.enquiries[0].quantity, null)
  assert.equal(state.enquiries[0].message, 'Old saved message')
  assert.equal(Object.hasOwn(state.buyer, 'enquiries'), false)
  assert.equal(state.listings.length, 1)
  assert.equal(state.buyer.requirements[0].buyerId, 'buyer-demo')
  assert.ok(validEnquiry(state.enquiries[0]))
  migrateConnections(state)
  assert.equal(state.enquiries.length, 1)
  assert.equal(visibleEnquiries(state, 'farmer').length, 0)
  assert.equal(visibleEnquiries(state, 'buyer').length, 1)
})
test('corrupt records and duplicate enquiry IDs are rejected', () => {
  assert.equal(validEnquiry({ ...enquiry, quantity: -1 }), false)
  assert.equal(validEnquiry({ ...enquiry, history: [] }), false)
  assert.equal(validEnquiry({ ...enquiry, history: [null] }), false)
  assert.equal(
    validEnquiry({ ...enquiry, status: 'Draft', quantity: -1 }),
    false,
  )
  assert.equal(validEnquiry({ ...enquiry, offeredPrice: -1 }), false)
  assert.equal(validEnquiry({ ...enquiry, createdAt: 'bad' }), false)
  const state = {
    profiles: { farmer: { name: 'F' }, buyer: { name: 'B' } },
    listings: [listing],
    buyer: { requirements: [] },
    enquiries: [enquiry, enquiry],
  }
  assert.throws(() => migrateConnections(state), /Invalid saved/)
})
