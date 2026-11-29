import { useState } from 'react'
import { useOffice, saveProduce } from '@/features/office/store'
import { CropPhoto, PageHeading } from '@/features/office/Shared'
import {
  formatDate,
  formatNumber,
  priceLabel,
} from '@/features/office/demoData'
import {
  categoryOf,
  categoryOptions,
  listingHref,
  emptyFilters,
  selectProduce,
  pricePerKg,
  quantityKg,
} from './selectors'
export function SaveButton({ listing }) {
  const { buyer } = useOffice(),
    [error, setError] = useState('')
  const saved = buyer.savedIds.includes(listing.id)
  return (
    <div className="buyer-save">
      <button
        type="button"
        className="underlink"
        aria-pressed={saved}
        aria-label={
          (saved ? 'Remove saved listing ' : 'Save listing ') + listing.crop
        }
        onClick={() => {
          try {
            saveProduce(listing.id, !saved)
            setError('')
          } catch (error) {
            setError(error.message)
          }
        }}
      >
        {saved ? 'Saved ✓' : 'Save listing'}
      </button>
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}
export function ProduceCollection({ listings, view = 'grid', farmer }) {
  return (
    <div
      className={
        'buyer-produce ' +
        (view === 'list' ? 'procurement-list' : 'editorial-grid')
      }
    >
      {listings.map((listing) => (
        <article key={listing.id} className="buyer-lot">
          <a
            href={listingHref(listing.id)}
            className="buyer-lot-image"
            aria-label={'View ' + listing.crop}
          >
            <CropPhoto
              src={listing.photos[0]}
              alt={listing.crop}
              loading="lazy"
            />
          </a>
          <div className="buyer-lot-body">
            <div className="buyer-lot-top">
              <span
                className={
                  'office-status ' + (listing.status === 'Sold' ? 'sold' : '')
                }
              >
                {listing.status === 'Active' ? 'Available' : 'Sold'}
              </span>
              <small>
                {listing.sample ? 'Sample listing' : 'Demo listing'}
              </small>
            </div>
            <h2>
              <a href={listingHref(listing.id)}>{listing.crop}</a>
            </h2>
            <p>
              {listing.variety} · {categoryOf(listing)}
            </p>
            <p className="office-caption">
              {listing.sellerName || farmer.name} · {listing.location}
            </p>
            <dl>
              <div>
                <dt>Quantity</dt>
                <dd>
                  {formatNumber(listing.quantity)} {listing.unit}
                </dd>
              </div>
              <div>
                <dt>Asking price</dt>
                <dd>{priceLabel(listing)}</dd>
              </div>
              <div>
                <dt>Harvest date</dt>
                <dd>{formatDate(listing.harvestDate)}</dd>
              </div>
            </dl>
            <div className="buyer-lot-actions">
              <a className="underlink" href={listingHref(listing.id)}>
                View produce
              </a>
              <SaveButton listing={listing} />
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
function FilterField({ name, label, filters, update, ...props }) {
  const numberInvalid =
    ['minPrice', 'maxPrice', 'minQuantity'].includes(name) &&
    filters[name] !== '' &&
    (!Number.isFinite(Number(filters[name])) || Number(filters[name]) < 0)
  const rangeInvalid =
    ['minPrice', 'maxPrice'].includes(name) &&
    filters.minPrice !== '' &&
    filters.maxPrice !== '' &&
    Number(filters.minPrice) > Number(filters.maxPrice)
  return (
    <div className="office-field">
      <label htmlFor={'filter-' + name}>{label}</label>
      <input
        id={'filter-' + name}
        aria-invalid={numberInvalid || rangeInvalid}
        aria-describedby={
          numberInvalid
            ? 'buyer-number-error'
            : rangeInvalid
              ? 'buyer-range-error'
              : undefined
        }
        value={filters[name]}
        onChange={(event) => update(name, event.target.value)}
        {...props}
      />
    </div>
  )
}
export function ExploreProduce() {
  const { listings, profiles } = useOffice()
  const [filters, setFilters] = useState({ ...emptyFilters }),
    [view, setView] = useState('grid')
  const update = (field, value) =>
    setFilters((previous) => ({ ...previous, [field]: value }))
  const invalid = ['minPrice', 'maxPrice', 'minQuantity'].some(
    (key) =>
      filters[key] !== '' &&
      (!Number.isFinite(Number(filters[key])) || Number(filters[key]) < 0),
  )
  const rangeInvalid =
    filters.minPrice !== '' &&
    filters.maxPrice !== '' &&
    Number(filters.minPrice) > Number(filters.maxPrice)
  const results =
    invalid || rangeInvalid ? [] : selectProduce(listings, filters)
  return (
    <>
      <PageHeading eyebrow="Procurement desk" title="Explore Produce">
        Good harvests, ready for their next chapter. Discover produce listed in
        the Farmer Workspace.
      </PageHeading>
      <form
        className="buyer-filters"
        onSubmit={(event) => event.preventDefault()}
        role="search"
        aria-label="Search and filter produce"
      >
        <div className="buyer-filter-main">
          <FilterField
            name="search"
            label="Search crops or varieties"
            filters={filters}
            update={update}
            placeholder="Tomatoes, wheat…"
          />
          <div className="office-field">
            <label htmlFor="filter-category">Crop category</label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(event) => update('category', event.target.value)}
            >
              <option value="All">All categories</option>
              {categoryOptions.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>
          <FilterField
            name="location"
            label="Location"
            filters={filters}
            update={update}
            placeholder="City, village or state"
          />
        </div>
        <div className="buyer-filter-extra">
          <FilterField
            name="minPrice"
            label="Minimum price (₹/kg)"
            filters={filters}
            update={update}
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
          />
          <FilterField
            name="maxPrice"
            label="Maximum price (₹/kg)"
            filters={filters}
            update={update}
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
          />
          <FilterField
            name="minQuantity"
            label="Minimum quantity (kg)"
            filters={filters}
            update={update}
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
          />
          <div className="office-field">
            <label htmlFor="filter-availability">Availability</label>
            <select
              id="filter-availability"
              value={filters.availability}
              onChange={(event) => update('availability', event.target.value)}
            >
              <option value="Active">Available only</option>
              <option value="All">All listings</option>
              <option value="Sold">Sold only</option>
            </select>
          </div>
        </div>
        <div className="buyer-filter-footer">
          <p className="office-caption">
            Price and quantity filters compare all units as ₹/kg and kg.
            Categories are inferred from crop names.
          </p>
          <button
            type="button"
            className="underlink"
            onClick={() => setFilters({ ...emptyFilters })}
          >
            Clear filters
          </button>
        </div>
        {invalid && (
          <p id="buyer-number-error" role="alert" className="field-error">
            Use zero or positive numbers for price and quantity filters.
          </p>
        )}
        {rangeInvalid && (
          <p id="buyer-range-error" role="alert" className="field-error">
            Maximum price must be at least the minimum price.
          </p>
        )}
      </form>
      <div className="buyer-results-bar">
        <p role="status">
          {results.length} {results.length === 1 ? 'listing' : 'listings'}
        </p>
        <div className="buyer-sort">
          <label htmlFor="produce-sort">Sort by</label>
          <select
            id="produce-sort"
            value={filters.sort}
            onChange={(event) => update('sort', event.target.value)}
          >
            <option value="newest">Newest listings</option>
            <option value="price">Lowest price / kg</option>
            <option value="quantity">Highest quantity / kg</option>
          </select>
        </div>
        <div
          className="buyer-view-switch"
          role="group"
          aria-label="Marketplace view"
        >
          <button
            aria-pressed={view === 'grid'}
            onClick={() => setView('grid')}
          >
            Image grid
          </button>
          <button
            aria-pressed={view === 'list'}
            onClick={() => setView('list')}
          >
            Procurement list
          </button>
        </div>
      </div>
      {results.length ? (
        <ProduceCollection
          listings={results}
          view={view}
          farmer={profiles.farmer}
        />
      ) : (
        <div className="office-empty">
          <h2>No produce matches this search.</h2>
          <p>
            Try a different crop, location or price range, or clear your
            filters. Newly published Farmer demo listings appear here
            automatically.
          </p>
          <button
            className="btn outline"
            onClick={() => setFilters({ ...emptyFilters })}
          >
            Reset filters
          </button>
        </div>
      )}
      <p className="office-caption buyer-footnote">
        All produce and prices are demonstration content. Sold lots are excluded
        from the available view.
      </p>
    </>
  )
}
export function SavedListings() {
  const { listings, buyer, profiles } = useOffice()
  const saved = buyer.savedIds
    .map((id) => listings.find((item) => item.id === id))
    .filter(Boolean)
  return (
    <>
      <PageHeading
        eyebrow="Procurement desk"
        title="Saved Listings"
        action={
          <a href="#/buyer/explore" className="btn dark">
            Explore Produce
          </a>
        }
      >
        Keep promising harvests close. Saved lots always show their current
        details and availability.
      </PageHeading>
      {saved.length ? (
        <ProduceCollection listings={saved} farmer={profiles.farmer} />
      ) : (
        <div className="office-empty">
          <h2>A shortlist for your next purchase.</h2>
          <p>
            Save produce from the marketplace to build your sourcing shortlist.
            Deleted listings are removed automatically.
          </p>
          <a href="#/buyer/explore" className="underlink">
            Find your first listing
          </a>
        </div>
      )}
    </>
  )
}
export function NormalizedFacts({ listing }) {
  return (
    <p className="office-caption">
      Equivalent to {formatNumber(quantityKg(listing))} kg at ₹
      {formatNumber(pricePerKg(listing))}/kg.
    </p>
  )
}
