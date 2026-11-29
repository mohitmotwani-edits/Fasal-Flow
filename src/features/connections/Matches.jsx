import { useState } from 'react'
import { useOffice } from '@/features/office/store'
import { PageHeading, Dialog } from '@/features/office/Shared'
import {
  formatDate,
  formatNumber,
  priceLabel,
} from '@/features/office/demoData'
import { listingHref } from '@/features/buyer/selectors'
import { selectMatches } from './selectors'
import './connections.css'
const labels = {
  crop: 'Crop compatibility',
  quantity: 'Quantity compatibility',
  location: 'Location compatibility',
  price: 'Price compatibility',
}
function Breakdown({ match }) {
  return (
    <div className="match-breakdown">
      <dl>
        {match.breakdown.map((factor) => (
          <div key={factor.key}>
            <dt>{labels[factor.key]}</dt>
            <dd>
              {factor.points}/{factor.max}
            </dd>
          </div>
        ))}
      </dl>
      <ul>
        {match.breakdown.map((factor) => (
          <li key={factor.key}>
            <span className={'factor-state ' + factor.state}>
              {factor.state}
            </span>{' '}
            {factor.reason}
          </li>
        ))}
      </ul>
    </div>
  )
}
export default function Matches({ role }) {
  const data = useOffice(),
    [review, setReview] = useState(null),
    [requirementId, setRequirementId] = useState('All')
  const matches = selectMatches(data, role).filter(
    (match) => requirementId === 'All' || match.requirementId === requirementId,
  )
  const requirements = data.buyer.requirements
  return (
    <>
      <PageHeading
        eyebrow={role === 'farmer' ? 'Farm Office' : 'Procurement desk'}
        title={role === 'farmer' ? 'Buyer Matches' : 'Listing Matches'}
      >
        Thoughtful connections, with the reasoning in plain sight.
      </PageHeading>
      <p className="demo-note">
        Deterministic compatibility scoring out of 100. This is not a
        probability of sale. Only active harvests and current buying
        requirements are considered. Required dates and additional notes are
        shown for review, but are not scored.
      </p>
      {role === 'buyer' && (
        <div className="connection-filter">
          <label htmlFor="match-requirement">Buying requirement</label>
          <select
            id="match-requirement"
            value={requirementId}
            onChange={(event) => setRequirementId(event.target.value)}
          >
            <option value="All">All current requirements</option>
            {requirements.map((req) => (
              <option value={req.id} key={req.id}>
                {req.crop} · {formatNumber(req.quantity)} {req.unit} ·{' '}
                {req.location}
              </option>
            ))}
          </select>
          <a className="underlink" href="#/buyer/requirements">
            Manage requirements
          </a>
        </div>
      )}
      <p className="office-caption" role="status">
        {matches.length} compatible crop{' '}
        {matches.length === 1 ? 'connection' : 'connections'}
      </p>
      {matches.length ? (
        matches.map((match) => {
          const lot = data.listings.find((item) => item.id === match.listingId),
            req = requirements.find((item) => item.id === match.requirementId)
          return (
            <article
              className="connection-match"
              key={match.listingId + '-' + match.requirementId}
            >
              <div className="match-heading">
                <div>
                  <p className="office-eyebrow">
                    {role === 'farmer'
                      ? data.profiles.buyer.name
                      : lot.sellerName || data.profiles.farmer.name}{' '}
                    · Demo {role === 'farmer' ? 'buyer' : 'farmer'}
                  </p>
                  <h2>{lot.crop}</h2>
                  <p>
                    {role === 'farmer' ? 'Requested' : 'Your requirement'}:{' '}
                    {formatNumber(req.quantity)} {req.unit} ·{' '}
                    {req.location || 'Location not specified'}
                  </p>
                </div>
                <div className="match-score">
                  <strong>
                    {match.score}
                    <small>/100</small>
                  </strong>
                  <span>Compatibility score</span>
                </div>
              </div>
              <dl className="connection-facts">
                <div>
                  <dt>Available harvest</dt>
                  <dd>
                    {formatNumber(lot.quantity)} {lot.unit}
                  </dd>
                </div>
                <div>
                  <dt>Asking price</dt>
                  <dd>{priceLabel(lot)}</dd>
                </div>
                <div>
                  <dt>Buyer target</dt>
                  <dd>
                    {req.price == null
                      ? 'Not specified'
                      : '₹' + formatNumber(req.price) + '/' + req.unit}
                  </dd>
                </div>
                <div>
                  <dt>Harvest date</dt>
                  <dd>{formatDate(lot.harvestDate)}</dd>
                </div>
                <div>
                  <dt>Farm location</dt>
                  <dd>{lot.location}</dd>
                </div>
              </dl>
              <Breakdown match={match} />
              <div className="buyer-lot-actions">
                {role === 'buyer' ? (
                  <a href={listingHref(lot.id)} className="btn dark">
                    View matching listing
                  </a>
                ) : (
                  <button
                    className="btn outline"
                    onClick={() =>
                      setReview({ listingId: lot.id, requirementId: req.id })
                    }
                  >
                    Review connection
                  </button>
                )}
              </div>
            </article>
          )
        })
      ) : (
        <div className="office-empty">
          <h2>A good connection starts with a clear need.</h2>
          <p>
            No current requirements match an active listing’s normalized crop
            name. Unrelated crops are never recommended. Sold and deleted lots
            are excluded.
          </p>
          <a
            className="btn dark"
            href={
              role === 'farmer' ? '#/farmer/harvest' : '#/buyer/requirements'
            }
          >
            {role === 'farmer'
              ? 'Review your harvests'
              : 'Add a buying requirement'}
          </a>
        </div>
      )}
      {review && (
        <ReviewConnection
          data={data}
          review={review}
          dismiss={() => setReview(null)}
        />
      )}
    </>
  )
}
function ReviewConnection({ data, review, dismiss }) {
  const listing = data.listings.find((item) => item.id === review.listingId),
    requirement = data.buyer.requirements.find(
      (item) => item.id === review.requirementId,
    )
  return (
    <Dialog title="Review this connection" dismiss={dismiss}>
      {listing && requirement ? (
        <>
          <h3>{data.profiles.buyer.name} · Buyer demo</h3>
          <p>
            {requirement.crop} · {formatNumber(requirement.quantity)}{' '}
            {requirement.unit}
          </p>
          <p>Preferred location: {requirement.location}</p>
          <p>Required by {formatDate(requirement.requiredDate)}</p>
          <p>
            Target price:{' '}
            {requirement.price == null
              ? 'Not specified'
              : '₹' + formatNumber(requirement.price) + '/' + requirement.unit}
          </p>
          <p>{requirement.notes || 'No additional requirements supplied.'}</p>
          <p className="demo-note">
            Review compatibility before proceeding. This recommendation does not
            create an enquiry or reserve produce.
          </p>
        </>
      ) : (
        <p>
          This listing or requirement was removed. Review the latest
          connections.
        </p>
      )}
      <div className="wizard-actions">
        <button className="btn outline" onClick={dismiss} autoFocus>
          Close review
        </button>
        <a className="underlink" href="#/farmer/enquiries" onClick={dismiss}>
          Incoming Enquiries
        </a>
      </div>
    </Dialog>
  )
}
