import { useState } from 'react'
import {
  useOffice,
  changeEnquiryStatus,
  removeEnquiry,
} from '@/features/office/store'
import { PageHeading } from '@/features/office/Shared'
import { formatNumber } from '@/features/office/demoData'
import { visibleEnquiries, transitions } from '@/services/enquiries'
import { listingHref } from '@/features/buyer/selectors'
import { timestamp } from './selectors'
import './connections.css'
const actions = {
  Accepted: 'Accept',
  Declined: 'Decline',
  Negotiating: 'Move to Negotiating',
  Closed: 'Close enquiry',
}
export default function Enquiries({ role }) {
  const data = useOffice(),
    [filter, setFilter] = useState('All'),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('')
  const entries = visibleEnquiries(data, role).filter(
    (item) => filter === 'All' || item.status === filter,
  )
  function update(item, next) {
    try {
      changeEnquiryStatus(item.id, next, item.revision)
      setError('')
      setNotice('Enquiry ' + item.id.slice(0, 8) + ' updated to ' + next + '.')
    } catch (error) {
      setError(error.message)
    }
  }
  return (
    <>
      <PageHeading
        eyebrow={role === 'farmer' ? 'Farm Office' : 'Procurement desk'}
        title={role === 'farmer' ? 'Incoming Enquiries' : 'My Enquiries'}
      >
        One conversation, shared across both demo workspaces.
      </PageHeading>
      <p className="demo-note">
        Submitted enquiries are persisted locally and visible to the matching
        farmer and buyer demo identities. Acceptance does not reserve stock or
        complete a sale.
      </p>
      <div className="connection-filter">
        <label htmlFor="enquiry-status">Enquiry status</label>
        <select
          id="enquiry-status"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="All">All statuses</option>
          {Object.keys(transitions)
            .filter((status) => role === 'buyer' || status !== 'Draft')
            .map((status) => (
              <option key={status}>{status}</option>
            ))}
        </select>
      </div>
      <p role="status" className="office-message">
        {notice}
      </p>
      {error && (
        <p className="office-error" role="alert">
          {error}
        </p>
      )}
      {entries.length ? (
        entries.map((item) => {
          const listing = data.listings.find((lot) => lot.id === item.listingId)
          return (
            <article className="connection-enquiry" key={item.id}>
              <div className="match-heading">
                <div>
                  <p className="office-eyebrow">
                    {role === 'farmer' ? item.buyerName : item.farmerName} ·
                    Demo {role === 'farmer' ? 'buyer' : 'farmer'}
                  </p>
                  <h2>{item.crop}</h2>
                  <small className="office-caption">Reference {item.id}</small>
                </div>
                <span
                  className={
                    'office-status enquiry-' + item.status.toLowerCase()
                  }
                >
                  {item.status === 'Draft'
                    ? 'Draft · Not submitted'
                    : item.status}
                </span>
              </div>
              {(!listing || listing.status !== 'Active') && (
                <p className="connection-warning">
                  {listing
                    ? 'This harvest is sold.'
                    : 'This harvest was deleted.'}{' '}
                  The enquiry record is retained for both parties.
                </p>
              )}
              <dl className="connection-facts">
                <div>
                  <dt>Requested quantity</dt>
                  <dd>
                    {item.quantity == null
                      ? 'Not specified'
                      : formatNumber(item.quantity) + ' ' + item.unit}
                  </dd>
                </div>
                <div>
                  <dt>Offered price</dt>
                  <dd>
                    {item.offeredPrice == null
                      ? 'Not supplied'
                      : '₹' + formatNumber(item.offeredPrice) + '/' + item.unit}
                  </dd>
                </div>
                <div>
                  <dt>
                    {item.status === 'Draft' ? 'Draft created' : 'Submitted'}
                  </dt>
                  <dd>{timestamp(item.createdAt)}</dd>
                </div>
                <div>
                  <dt>Last updated</dt>
                  <dd>{timestamp(item.updatedAt)}</dd>
                </div>
              </dl>
              <p className="buyer-message">{item.message}</p>
              <details className="enquiry-history">
                <summary>Status history</summary>
                <ol>
                  {item.history.map((event, index) => (
                    <li key={index}>
                      {event.status} · {timestamp(event.at)}
                    </li>
                  ))}
                </ol>
              </details>
              <div className="connection-enquiry-actions">
                {role === 'farmer' ? (
                  transitions[item.status].map((status) => (
                    <button
                      className={
                        status === 'Declined'
                          ? 'btn outline danger'
                          : 'btn outline'
                      }
                      key={status}
                      onClick={() => update(item, status)}
                    >
                      {actions[status]}
                    </button>
                  ))
                ) : (
                  <>
                    {listing && (
                      <a
                        className="underlink"
                        href={listingHref(item.listingId)}
                      >
                        {item.status === 'Draft'
                          ? 'Open listing / edit draft'
                          : 'View listing'}
                      </a>
                    )}
                    {item.status === 'Draft' && (
                      <button
                        className="underlink danger"
                        onClick={() => {
                          try {
                            removeEnquiry(item.id)
                            setError('')
                            setNotice('Unsent draft removed.')
                          } catch (error) {
                            setError(error.message)
                          }
                        }}
                      >
                        Remove draft
                      </button>
                    )}
                  </>
                )}
              </div>
            </article>
          )
        })
      ) : (
        <div className="office-empty">
          <h2>
            {role === 'farmer'
              ? 'Your next conversation starts here.'
              : 'A good question opens a connection.'}
          </h2>
          <p>
            {role === 'farmer'
              ? 'No submitted enquiries match this status. Buyer submissions will appear here automatically.'
              : 'No enquiries match this status. Open an available harvest to submit an enquiry or prepare an unsent draft.'}
          </p>
          {role === 'buyer' && (
            <a className="btn dark" href="#/buyer/explore">
              Explore Produce
            </a>
          )}
        </div>
      )}
    </>
  )
}
