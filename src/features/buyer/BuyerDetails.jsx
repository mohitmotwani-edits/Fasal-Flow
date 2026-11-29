import EnquiryForm from '@/features/connections/EnquiryForm'
import { useEffect, useState } from 'react'
import { useOffice, recordViewed } from '@/features/office/store'
import { PageHeading, CropPhoto } from '@/features/office/Shared'
import {
  formatNumber,
  formatDate,
  priceLabel,
} from '@/features/office/demoData'
import { categoryOf } from './selectors'
import { SaveButton, NormalizedFacts } from './BuyerProduce'
export default function BuyerDetails({ id }) {
  const { listings, profiles } = useOffice()
  const listing = listings.find((item) => item.id === id)
  const [selected, setSelected] = useState(0),
    [enquire, setEnquire] = useState(false),
    [notice, setNotice] = useState('')
  useEffect(() => {
    if (id) recordViewed(id)
  }, [id])
  if (!listing)
    return (
      <>
        <PageHeading
          eyebrow="Procurement desk"
          title="This harvest is no longer listed."
        />
        <p>
          The farmer may have removed this lot. Browse the current marketplace
          for other produce.
        </p>
        <a href="#/buyer/explore" className="underlink">
          Back to Explore Produce
        </a>
      </>
    )
  return (
    <>
      <a href="#/buyer/explore" className="underlink buyer-back">
        Back to Explore Produce
      </a>
      <PageHeading
        eyebrow={listing.sample ? 'Sample listing' : 'Demo listing'}
        title={listing.crop}
      >
        {listing.variety} · {categoryOf(listing)} · {listing.location}
      </PageHeading>
      <p className="office-message" role="status">
        {notice}
      </p>
      <div className="buyer-detail-layout">
        <div className="buyer-gallery">
          <CropPhoto
            className="buyer-main-photo"
            src={listing.photos[Math.min(selected, listing.photos.length - 1)]}
            alt={listing.crop}
          />
          {listing.photos.length > 1 && (
            <div
              className="buyer-thumbnails"
              role="group"
              aria-label="Produce photographs"
            >
              {listing.photos.map((src, index) => (
                <button
                  key={index}
                  aria-label={'Show photo ' + (index + 1)}
                  aria-pressed={selected === index}
                  onClick={() => setSelected(index)}
                >
                  <CropPhoto
                    src={src}
                    alt={'Photo ' + (index + 1) + ' of ' + listing.crop}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="buyer-detail-summary">
          <span
            className={
              'office-status ' + (listing.status === 'Sold' ? 'sold' : '')
            }
          >
            {listing.status === 'Active' ? 'Available' : 'Sold'}
          </span>
          <p className="buyer-detail-price">{priceLabel(listing)}</p>
          <p>
            {formatNumber(listing.quantity)} {listing.unit}{' '}
            {listing.status === 'Active' ? 'available' : 'in this sold lot'}
          </p>
          <NormalizedFacts listing={listing} />
          <dl>
            <div>
              <dt>Harvest date</dt>
              <dd>{formatDate(listing.harvestDate)}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{listing.location}</dd>
            </div>
            <div>
              <dt>Variety</dt>
              <dd>{listing.variety}</dd>
            </div>
            <div>
              <dt>Supplier</dt>
              <dd>{listing.sellerName || profiles.farmer.name}</dd>
            </div>
          </dl>
          <h2>From the grower</h2>
          <p>{listing.quality}</p>
          <div className="buyer-detail-actions">
            <button
              className="btn dark"
              disabled={listing.status !== 'Active'}
              onClick={() => setEnquire(true)}
            >
              Send Enquiry
            </button>
            <SaveButton listing={listing} />
          </div>
          <p className="office-caption">
            {listing.status === 'Active'
              ? 'Submit a local demo enquiry to the farmer inbox, or save an unsent draft.'
              : 'This lot has sold and is unavailable for new enquiries.'}
          </p>
        </div>
      </div>
      <p className="demo-note buyer-footnote">
        Demonstration produce listing. Supplier display names, quantities and
        asking prices are for frontend exploration. No contact information or
        live trading is exposed.
      </p>
      {enquire && (
        <EnquiryForm
          listing={listing}
          dismiss={() => setEnquire(false)}
          onSaved={setNotice}
        />
      )}
    </>
  )
}
