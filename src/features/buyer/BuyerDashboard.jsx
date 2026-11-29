import { activeEnquiries } from '@/features/connections/selectors'
import { useOffice } from '@/features/office/store'
import { PageHeading } from '@/features/office/Shared'
import { formatNumber, formatDate } from '@/features/office/demoData'
import { listingHref, selectProduce, emptyFilters } from './selectors'
import { ProduceCollection } from './BuyerProduce'
export default function BuyerDashboard() {
  const data = useOffice()
  const { buyer, profiles, listings } = data
  const active = activeEnquiries(data, 'buyer')
  const recent = buyer.recentIds
    .map((id) => listings.find((item) => item.id === id))
    .filter(Boolean)
  const currentRequirements = buyer.requirements.filter(
    (item) => item.requiredDate >= new Date().toLocaleDateString('en-CA'),
  )
  const saved = listings.filter((item) => buyer.savedIds.includes(item.id))
  const activity = selectProduce(listings, {
    ...emptyFilters,
    availability: 'All',
  }).slice(0, 4)
  return (
    <>
      <PageHeading
        eyebrow="Procurement desk"
        title={'Welcome, ' + profiles.buyer.name.split(' ')[0] + '.'}
        action={
          <a className="btn dark" href="#/buyer/explore">
            Explore Produce
          </a>
        }
      >
        {profiles.buyer.description} · {profiles.buyer.location}
      </PageHeading>
      <p className="connection-inline-link">
        <a href="#/buyer/matches" className="underlink">
          View matches for your buying requirements
        </a>
      </p>
      <div className="office-stats">
        <div>
          <span>Active enquiries</span>
          <strong>{String(active.length).padStart(2, '0')}</strong>
          <small className="buyer-stat-note">Submitted locally</small>
        </div>
        <div>
          <span>Saved produce listings</span>
          <strong>{String(saved.length).padStart(2, '0')}</strong>
          <a href="#/buyer/saved" className="underlink">
            Open your shortlist
          </a>
        </div>
        <div>
          <span>Buying requirements</span>
          <strong>{String(buyer.requirements.length).padStart(2, '0')}</strong>
          <a href="#/buyer/requirements" className="underlink">
            Manage briefs
          </a>
        </div>
      </div>
      <div className="buyer-desk-layout">
        <section>
          <div className="office-section-title">
            <h2>Marketplace notebook</h2>
            <a href="#/buyer/explore" className="underlink">
              Explore all
            </a>
          </div>
          <p className="office-caption">
            Recent listings and their current availability from the shared farm
            inventory.
          </p>
          {activity.length ? (
            activity.map((lot) => (
              <article className="buyer-activity" key={lot.id}>
                <div>
                  <h3>
                    <a href={listingHref(lot.id)}>{lot.crop}</a>
                  </h3>
                  <p>
                    {lot.location} · {formatNumber(lot.quantity)} {lot.unit}
                  </p>
                </div>
                <span
                  className={
                    'office-status ' + (lot.status === 'Sold' ? 'sold' : '')
                  }
                >
                  {lot.status === 'Active' ? 'Available' : 'Sold'}
                </span>
              </article>
            ))
          ) : (
            <p className="office-empty">
              There are no listings yet. Publish a harvest in the Farmer Demo to
              see it here.
            </p>
          )}
        </section>
        <aside className="office-tip">
          <p className="office-eyebrow">Current buying requirements</p>
          {currentRequirements.length ? (
            <>
              <h2>{currentRequirements[0].crop}</h2>
              <p>
                {formatNumber(currentRequirements[0].quantity)}{' '}
                {currentRequirements[0].unit} ·{' '}
                {currentRequirements[0].location}
              </p>
              <p>
                Required by {formatDate(currentRequirements[0].requiredDate)}
              </p>
              <a href="#/buyer/requirements" className="underlink">
                Review your requirements
              </a>
            </>
          ) : (
            <>
              <h2>Start with a clear brief.</h2>
              <p>
                A crop, a quantity and the right location. Set out what your
                next purchase needs.
              </p>
              <a href="#/buyer/requirements" className="underlink">
                Add a buying requirement
              </a>
            </>
          )}
        </aside>
      </div>
      <div className="office-section-title">
        <h2>Recently viewed produce</h2>
        <span className="office-caption">
          {Math.min(recent.length, 3)} most recently viewed{' '}
          {recent.length === 1 ? 'lot' : 'lots'}
        </span>
      </div>
      {recent.length ? (
        <ProduceCollection
          listings={recent.slice(0, 3)}
          farmer={profiles.farmer}
        />
      ) : (
        <div className="office-empty">
          <p>Open a produce listing to begin your sourcing notebook.</p>
          <a href="#/buyer/explore" className="underlink">
            Find your next harvest
          </a>
        </div>
      )}
    </>
  )
}
