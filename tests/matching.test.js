import test from 'node:test'
import assert from 'node:assert/strict'
import {
  evaluateMatch,
  normalizeCrop,
  rankMatches,
} from '../src/services/matching.js'
const listing = {
  id: 'lot',
  crop: 'Fresh Tomatoes',
  quantity: 500,
  unit: 'kg',
  price: 15,
  location: 'Ambala, Haryana',
  status: 'Active',
}
const requirement = {
  id: 'req',
  crop: 'tomato',
  quantity: 400,
  unit: 'kg',
  price: 20,
  location: 'Ambala, Haryana',
}
test('500kg covers a 400kg requirement with an explicit 40/25/20/15 breakdown', () => {
  const match = evaluateMatch(listing, requirement)
  assert.equal(match.score, 100)
  assert.deepEqual(
    match.breakdown.map((item) => item.points),
    [40, 25, 20, 15],
  )
  assert.equal(match.breakdown[1].state, 'sufficient')
  assert.equal(match.issues.length, 0)
})
test('normalization is conservative and preserves meaningful crop words and Unicode marks', () => {
  assert.equal(normalizeCrop('  FRESH, Tomatoes! '), 'tomato')
  assert.equal(
    evaluateMatch(listing, { ...requirement, crop: 'potatoes' }),
    null,
  )
  assert.equal(
    evaluateMatch(listing, { ...requirement, crop: 'cherry tomato' }),
    null,
  )
  assert.notEqual(normalizeCrop('कमल'), normalizeCrop('कुमाल'))
})
test('exact, surplus, partial and insufficient quantities are distinguished', () => {
  assert.equal(
    evaluateMatch(listing, { ...requirement, quantity: 500 }).breakdown[1]
      .state,
    'exact',
  )
  const partial = evaluateMatch(listing, { ...requirement, quantity: 800 })
  assert.equal(partial.breakdown[1].state, 'partial')
  assert.equal(partial.breakdown[1].points, 16)
  assert.equal(
    evaluateMatch(listing, { ...requirement, quantity: 1001 }).breakdown[1]
      .state,
    'insufficient',
  )
  assert.equal(
    evaluateMatch({ ...listing, quantity: 399.99 }, requirement).breakdown[1]
      .points,
    24,
  )
})
test('units normalize for quantity and price', () => {
  const match = evaluateMatch(
    { ...listing, quantity: 5, unit: 'quintal', price: 1500 },
    { ...requirement, quantity: 0.4, unit: 'tonne', price: 20000 },
  )
  assert.equal(match.score, 100)
})
test('missing budget receives zero price points and an explanation', () => {
  const match = evaluateMatch(listing, { ...requirement, price: null })
  assert.equal(match.score, 85)
  assert.equal(match.breakdown[3].state, 'missing')
  assert.match(match.issues.join(), /budget.*missing/)
  assert.equal(
    evaluateMatch({ ...listing, price: undefined }, requirement).breakdown[3]
      .points,
    0,
  )
})
test('missing quantities, units and locations receive no fabricated points', () => {
  const match = evaluateMatch(
    { ...listing, quantity: null, location: '' },
    { ...requirement, price: null },
  )
  assert.equal(match.score, 40)
  assert.equal(
    evaluateMatch({ ...listing, unit: 'crate' }, requirement).breakdown[1]
      .state,
    'missing',
  )
})
test('shared comma-delimited location labels get 12 points without invented distances', () => {
  const match = evaluateMatch(listing, {
    ...requirement,
    location: 'Karnal, Haryana',
  })
  assert.equal(match.breakdown[2].points, 12)
  assert.match(match.breakdown[2].reason, /no distance/)
  assert.equal(
    evaluateMatch(listing, { ...requirement, location: 'Jaipur, Rajasthan' })
      .breakdown[2].state,
    'incompatible',
  )
})
test('above-budget supply is clearly incompatible on price', () => {
  const match = evaluateMatch(listing, { ...requirement, price: 10 })
  assert.equal(match.breakdown[3].points, 0)
  assert.match(match.breakdown[3].reason, /exceeds budget/)
})
test('sold, deleted and unrelated crops are excluded and ranking is stable', () => {
  assert.equal(evaluateMatch({ ...listing, status: 'Sold' }, requirement), null)
  assert.equal(evaluateMatch(undefined, requirement), null)
  const result = rankMatches(
    [
      { ...listing, id: 'z', price: 30 },
      { ...listing, id: 'a' },
    ],
    [requirement, { ...requirement, id: 'unrelated', crop: 'rice' }],
  )
  assert.deepEqual(
    result.map((item) => item.listingId),
    ['a', 'z'],
  )
  assert.deepEqual(rankMatches([listing], []), [])
})
