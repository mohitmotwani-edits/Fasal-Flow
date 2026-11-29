import { kilograms, perKilogram } from './marketUnits.js'
export const weights = { crop: 40, quantity: 25, location: 20, price: 15 }
const clean = (value) =>
  typeof value === 'string'
    ? value
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    : ''
const plurals = {
  tomatoes: 'tomato',
  potatoes: 'potato',
  onions: 'onion',
  carrots: 'carrot',
  capsicums: 'capsicum',
  apples: 'apple',
  bananas: 'banana',
}
export function normalizeCrop(value) {
  return clean(value)
    .split(' ')
    .filter((word) => word && word !== 'fresh')
    .map((word) => plurals[word] || word)
    .join(' ')
}
function factor(key, points, state, reason) {
  return { key, points, max: weights[key], state, reason }
}
export function evaluateMatch(listing, requirement) {
  if (!listing || !requirement || listing.status !== 'Active') return null
  const crop = normalizeCrop(listing.crop),
    desired = normalizeCrop(requirement.crop)
  if (!crop || !desired || crop !== desired) return null
  const breakdown = [
    factor(
      'crop',
      40,
      'compatible',
      'Crop names match after case, punctuation, whitespace, “fresh” and supported plural normalization.',
    ),
  ]
  const supply = kilograms(listing.quantity, listing.unit),
    demand = kilograms(requirement.quantity, requirement.unit)
  if (supply === null || demand === null)
    breakdown.push(
      factor('quantity', 0, 'missing', 'A valid quantity or unit is missing.'),
    )
  else if (Math.abs(supply - demand) < 1e-7)
    breakdown.push(
      factor(
        'quantity',
        25,
        'exact',
        'Exact supply: ' + supply + ' kg for ' + demand + ' kg requested.',
      ),
    )
  else if (supply > demand)
    breakdown.push(
      factor(
        'quantity',
        25,
        'sufficient',
        'Full requirement covered: ' +
          supply +
          ' kg available for ' +
          demand +
          ' kg requested.',
      ),
    )
  else if (supply / demand >= 0.5)
    breakdown.push(
      factor(
        'quantity',
        Math.min(24, Math.round((25 * supply) / demand)),
        'partial',
        'Partial supply: ' +
          supply +
          ' of ' +
          demand +
          ' kg; ' +
          Math.round((supply / demand) * 100) +
          '% coverage.',
      ),
    )
  else
    breakdown.push(
      factor(
        'quantity',
        0,
        'insufficient',
        'Insufficient supply: less than half the requested quantity is available (' +
          supply +
          ' of ' +
          demand +
          ' kg).',
      ),
    )
  const location = clean(listing.location),
    preferred = clean(requirement.location)
  const places = (value) =>
    typeof value === 'string' ? value.split(',').map(clean).filter(Boolean) : []
  const shared = places(listing.location).find((place) =>
    places(requirement.location).includes(place),
  )
  if (!location || !preferred)
    breakdown.push(
      factor(
        'location',
        0,
        'missing',
        'A supplier or preferred location is missing; no distance is inferred.',
      ),
    )
  else if (location === preferred)
    breakdown.push(
      factor(
        'location',
        20,
        'compatible',
        'The supplied location labels match. No distance is inferred.',
      ),
    )
  else if (shared)
    breakdown.push(
      factor(
        'location',
        12,
        'partial',
        'Shared location label: ' +
          shared +
          '. Full locations differ; no distance is inferred.',
      ),
    )
  else
    breakdown.push(
      factor(
        'location',
        0,
        'incompatible',
        'Location labels differ. Geographic proximity is unknown.',
      ),
    )
  const asking = perKilogram(listing.price, listing.unit),
    budget = perKilogram(requirement.price, requirement.unit)
  if (asking === null || budget === null)
    breakdown.push(
      factor(
        'price',
        0,
        'missing',
        'A valid asking price, buyer budget or price unit is missing.',
      ),
    )
  else if (asking <= budget)
    breakdown.push(
      factor(
        'price',
        15,
        'compatible',
        'Asking price ₹' +
          asking.toFixed(2) +
          '/kg is within budget ₹' +
          budget.toFixed(2) +
          '/kg.',
      ),
    )
  else
    breakdown.push(
      factor(
        'price',
        0,
        'incompatible',
        'Asking price ₹' +
          asking.toFixed(2) +
          '/kg exceeds budget ₹' +
          budget.toFixed(2) +
          '/kg.',
      ),
    )
  return {
    listingId: listing.id,
    requirementId: requirement.id,
    score: breakdown.reduce((sum, item) => sum + item.points, 0),
    breakdown,
    reasons: breakdown
      .filter((item) =>
        ['compatible', 'exact', 'sufficient'].includes(item.state),
      )
      .map((item) => item.reason),
    issues: breakdown
      .filter(
        (item) => !['compatible', 'exact', 'sufficient'].includes(item.state),
      )
      .map((item) => item.reason),
  }
}
export function rankMatches(listings, requirements) {
  return requirements
    .flatMap((requirement) =>
      listings
        .map((listing) => evaluateMatch(listing, requirement))
        .filter(Boolean),
    )
    .sort(
      (a, b) =>
        b.score - a.score ||
        String(a.listingId).localeCompare(String(b.listingId)) ||
        String(a.requirementId).localeCompare(String(b.requirementId)),
    )
}
