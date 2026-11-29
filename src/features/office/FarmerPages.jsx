import ConnectionEnquiries from '@/features/connections/Enquiries'
import Matches from '@/features/connections/Matches'
import { visibleEnquiries, activeStatuses } from '@/services/enquiries'
import { useState } from 'react'
import { useOffice, changeListing, saveProfile } from './store'
import { formatNumber, units } from './demoData'
import { PageHeading, ListingRow, Dialog } from './Shared'
export function Overview() {
  const data = useOffice()
  const { listings, profiles } = data
  const enquiries = visibleEnquiries(data, 'farmer')
  const incoming = enquiries.filter((item) =>
    activeStatuses.includes(item.status),
  )
  const active = listings.filter((item) => item.status === 'Active')
  const quantity = active.reduce(
    (sum, item) => sum + item.quantity * units[item.unit],
    0,
  )
  return (
    <>
      <PageHeading
        title={'Good morning, ' + profiles.farmer.name.split(' ')[0] + '.'}
        action={
          <a className="btn dark" href="#/farmer/new">
            Add New Harvest
          </a>
        }
      >
        A little clarity for the next move. Here is your farm at a glance.
      </PageHeading>
      <div className="office-stats">
        <div>
          <span>Active listings</span>
          <strong>{active.length.toString().padStart(2, '0')}</strong>
        </div>
        <div>
          <span>Total listed quantity · active</span>
          <strong>
            {formatNumber(quantity)} <small>kg</small>
          </strong>
        </div>
        <div>
          <span>Incoming enquiries · active</span>
          <strong>{incoming.length.toString().padStart(2, '0')}</strong>
        </div>
      </div>
      <div className="office-section-title">
        <h2>Your recent harvests</h2>
        <a href="#/farmer/harvest" className="underlink">
          Manage all listings
        </a>
      </div>
      {listings.length ? (
        listings.slice(0, 3).map((listing) => (
          <ListingRow
            key={listing.id}
            listing={listing}
            actions={
              <a
                href={'#/farmer/edit/' + encodeURIComponent(listing.id)}
                className="underlink"
              >
                Edit listing
              </a>
            }
          />
        ))
      ) : (
        <EmptyHarvest />
      )}
      <div className="activity-layout">
        <section>
          <div className="office-section-title">
            <h2>Recent buyer activity</h2>
            <span className="office-caption">Submitted enquiries</span>
          </div>
          {enquiries.length === 0 && (
            <p className="office-caption">
              No buyer enquiries have been submitted yet.
            </p>
          )}
          {enquiries.slice(0, 2).map((item) => (
            <article className="activity" key={item.id}>
              <div className="activity-mark" aria-hidden="true">
                ↗
              </div>
              <div>
                <h3>{item.buyerName}</h3>
                <p>Sent an enquiry about {item.crop.toLowerCase()}.</p>
                <a href="#/farmer/enquiries" className="underlink">
                  View enquiry
                </a>
              </div>
            </article>
          ))}
        </section>
        <aside className="office-tip">
          <p className="office-eyebrow">A better listing</p>
          <h2>
            Let your harvest
            <br />
            tell its story.
          </h2>
          <p>
            A clear photograph, an honest quantity and a little detail help a
            buyer understand your produce.
          </p>
          <a href="#/farmer/new" className="underlink">
            Create a listing
          </a>
        </aside>
      </div>
    </>
  )
}
function EmptyHarvest() {
  return (
    <div className="office-empty">
      <h2>Your next harvest starts here.</h2>
      <p>
        You have no listings yet. Add your first crop to this demo farm office.
      </p>
      <a href="#/farmer/new" className="btn dark">
        Add New Harvest
      </a>
    </div>
  )
}
export function MyHarvest({ saved }) {
  const { listings } = useOffice()
  const [filter, setFilter] = useState('All'),
    [confirm, setConfirm] = useState(null),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(
      saved ? 'Your demo listing has been saved.' : '',
    )
  const visible = listings.filter(
    (item) => filter === 'All' || item.status === filter,
  )
  function perform(action, id) {
    try {
      changeListing(id, action)
      setConfirm(null)
      setError('')
      setNotice(
        action === 'delete'
          ? 'Demo listing deleted.'
          : 'Listing marked as sold.',
      )
    } catch (error) {
      setError(error.message)
    }
  }
  return (
    <>
      <PageHeading
        title="My Harvest"
        action={
          <a className="btn dark" href="#/farmer/new">
            Add New Harvest
          </a>
        }
      >
        Every lot, in one place. Keep quantities, prices and availability up to
        date.
      </PageHeading>
      <div role="status" className="office-message">
        {notice}
      </div>
      {error && (
        <p role="alert" className="office-error">
          {error}
        </p>
      )}
      <div className="office-list-toolbar">
        <div
          className="filters"
          role="group"
          aria-label="Filter harvest status"
        >
          {['All', 'Active', 'Sold'].map((name) => (
            <button
              key={name}
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <span>
          {visible.length} {visible.length === 1 ? 'listing' : 'listings'}
        </span>
      </div>
      {!listings.length ? (
        <EmptyHarvest />
      ) : visible.length ? (
        visible.map((listing) => (
          <ListingRow
            key={listing.id}
            listing={listing}
            actions={
              <>
                <a
                  className="underlink"
                  href={'#/farmer/edit/' + encodeURIComponent(listing.id)}
                >
                  Edit
                </a>
                <button
                  className="underlink"
                  disabled={listing.status === 'Sold'}
                  onClick={() => perform('sold', listing.id)}
                >
                  {listing.status === 'Sold' ? 'Sold' : 'Mark as sold'}
                </button>
                <button
                  className="underlink danger"
                  onClick={() => {
                    setError('')
                    setConfirm(listing)
                  }}
                >
                  Delete
                </button>
              </>
            }
          />
        ))
      ) : (
        <p className="office-empty">
          No {filter.toLowerCase()} listings. Choose another status or add a
          harvest.
        </p>
      )}
      {confirm && (
        <Dialog
          title={'Delete ' + confirm.crop + '?'}
          dismiss={() => setConfirm(null)}
        >
          <p>
            This removes the demo listing and its photos from this browser. This
            action cannot be undone.
          </p>
          {error && (
            <p className="office-error" role="alert">
              {error}
            </p>
          )}
          <div className="wizard-actions">
            <button
              className="btn outline"
              onClick={() => setConfirm(null)}
              autoFocus
            >
              Keep listing
            </button>
            <button
              className="btn dark"
              onClick={() => perform('delete', confirm.id)}
            >
              Delete listing
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
export function Enquiries() {
  return <ConnectionEnquiries role="farmer" />
}
export function BuyerMatches() {
  return <Matches role="farmer" />
}
export function Insights() {
  const { listings } = useOffice()
  const active = listings.filter((lot) => lot.status === 'Active')
  return (
    <>
      <PageHeading title="AI Insights">
        A useful perspective on your harvests.
      </PageHeading>
      <p className="demo-note">
        AI-assisted recommendations are planned. The checklist below uses your
        saved listing fields and simple rules.
      </p>
      <div className="office-section-title">
        <h2>Your listing checklist</h2>
        <span>{active.length} active listings</span>
      </div>
      {active.length ? (
        active.map((lot) => (
          <article className="enquiry" key={lot.id}>
            <div>
              <h2>{lot.crop}</h2>
              <p>{lot.location}</p>
            </div>
            <div>
              <p>
                {lot.photos.length > 1
                  ? 'Multiple photos are attached.'
                  : 'Consider adding another angle of your produce.'}
              </p>
              <p>
                {lot.quality.length >= 60
                  ? 'Your quality description includes helpful detail.'
                  : 'Add more detail about grading, packing and collection.'}
              </p>
              <a
                className="underlink"
                href={'#/farmer/edit/' + encodeURIComponent(lot.id)}
              >
                Refine listing
              </a>
            </div>
          </article>
        ))
      ) : (
        <p className="office-empty">
          Add an active harvest to see its listing checklist.
        </p>
      )}
    </>
  )
}
export function Profile({ role }) {
  const { profiles } = useOffice()
  const [profile, setProfile] = useState(() => ({ ...profiles[role] })),
    [message, setMessage] = useState(''),
    [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    try {
      saveProfile(role, profile)
      setError('')
      setMessage('Demo profile saved.')
    } catch (error) {
      setError(error.message)
    }
  }
  return (
    <>
      <PageHeading
        title="Your profile"
        eyebrow={role === 'farmer' ? 'Farm Office' : 'Buyer Office'}
      >
        The person behind the next connection.
      </PageHeading>
      <form className="office-form profile-form" onSubmit={submit}>
        <p className="demo-note">
          {role === 'farmer' ? 'Farmer' : 'Buyer'} demo account. Profile changes
          are stored only in this browser.
        </p>
        {[
          ['name', 'Display name'],
          ['location', 'Location'],
          [
            'description',
            role === 'farmer' ? 'About your farm' : 'About your business',
          ],
        ].map(([field, label]) => (
          <div className="office-field" key={field}>
            <label htmlFor={'profile-' + field}>{label}</label>
            <input
              id={'profile-' + field}
              value={profile[field]}
              required={field !== 'description'}
              maxLength={140}
              onChange={(event) => {
                setProfile((previous) => ({
                  ...previous,
                  [field]: event.target.value,
                }))
                setMessage('')
              }}
            />
          </div>
        ))}
        {error && (
          <p className="office-error" role="alert">
            {error}
          </p>
        )}
        <p role="status">{message}</p>
        <button className="btn dark" type="submit">
          Save demo profile
        </button>
      </form>
    </>
  )
}
