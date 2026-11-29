import { useRef, useState } from 'react'
import {
  useOffice,
  saveEnquiryDraft,
  submitEnquiry,
} from '@/features/office/store'
import { Dialog } from '@/features/office/Shared'
import { validateEnquiry } from '@/services/enquiries'
export default function EnquiryForm({
  listing: initialListing,
  dismiss,
  onSaved,
}) {
  const data = useOffice()
  const [listing] = useState(() => initialListing)
  const [previous] = useState(() =>
    data.enquiries.find(
      (item) =>
        item.listingId === listing.id &&
        item.buyerId === data.profiles.buyer.id &&
        item.status === 'Draft',
    ),
  )
  const [requestId] = useState(() => previous?.id || crypto.randomUUID())
  const done = useRef(false),
    form = useRef(null)
  const [draft, setDraft] = useState(() => ({
      quantity: previous?.quantity ?? '',
      offeredPrice: previous?.offeredPrice ?? '',
      message: previous?.message || '',
    })),
    [errors, setErrors] = useState({}),
    [error, setError] = useState('')
  function update(key, value) {
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
    setError('')
  }
  function persist(event, asDraft = false) {
    event.preventDefault()
    if (done.current) return
    const issues = validateEnquiry(draft, listing)
    if (asDraft && !draft.quantity) delete issues.quantity
    setErrors(issues)
    if (Object.keys(issues).length) {
      requestAnimationFrame(() =>
        form.current?.querySelector('[aria-invalid="true"]')?.focus(),
      )
      return
    }
    try {
      if (asDraft) {
        saveEnquiryDraft(listing.id, draft, requestId, previous?.revision)
        onSaved('Draft saved locally. It has not been submitted.')
      } else {
        const id = submitEnquiry(
          listing.id,
          draft,
          requestId,
          listing.revision,
          previous?.revision,
        )
        onSaved(
          'Enquiry ' +
            id.slice(0, 8) +
            ' submitted to the Farmer demo inbox. Status: New.',
        )
      }
      done.current = true
      dismiss()
    } catch (error) {
      setError(error.message)
    }
  }
  return (
    <Dialog title="Send an enquiry" dismiss={dismiss}>
      <form
        className="connection-enquiry-form"
        ref={form}
        noValidate
        onSubmit={persist}
      >
        <p className="demo-note">
          This creates a persistent local demo enquiry in the farmer’s inbox. It
          does not place an order or reserve stock.
        </p>
        <div className="office-field">
          <label htmlFor="enquiry-reference">Listing reference</label>
          <input
            id="enquiry-reference"
            readOnly
            value={listing.crop + ' · ' + listing.id}
          />
        </div>
        <div className="office-field">
          <label htmlFor="enquiry-buyer">Buyer identity</label>
          <input
            id="enquiry-buyer"
            readOnly
            value={data.profiles.buyer.name + ' · Buyer demo'}
          />
        </div>
        <div className="form-grid">
          <div className="office-field">
            <label htmlFor="enquiry-quantity">
              Requested quantity ({listing.unit})
            </label>
            <input
              autoFocus
              id="enquiry-quantity"
              type="number"
              min="0.01"
              max={listing.quantity}
              step="any"
              value={draft.quantity}
              onChange={(event) => update('quantity', event.target.value)}
              aria-invalid={Boolean(errors.quantity)}
              aria-describedby={
                errors.quantity ? 'enquiry-quantity-error' : 'enquiry-available'
              }
            />
            <small id="enquiry-available">
              Available: {listing.quantity} {listing.unit}
            </small>
            {errors.quantity && (
              <small className="field-error" id="enquiry-quantity-error">
                {errors.quantity}
              </small>
            )}
          </div>
          <div className="office-field">
            <label htmlFor="enquiry-offer">
              Offered price (₹/{listing.unit}, optional)
            </label>
            <input
              id="enquiry-offer"
              type="number"
              min="0"
              step="any"
              value={draft.offeredPrice}
              onChange={(event) => update('offeredPrice', event.target.value)}
              aria-invalid={Boolean(errors.offeredPrice)}
              aria-describedby={
                errors.offeredPrice ? 'enquiry-offer-error' : undefined
              }
            />
            {errors.offeredPrice && (
              <small className="field-error" id="enquiry-offer-error">
                {errors.offeredPrice}
              </small>
            )}
          </div>
        </div>
        <div className="office-field">
          <label htmlFor="enquiry-message">Message to farmer</label>
          <textarea
            id="enquiry-message"
            rows={4}
            maxLength={1500}
            value={draft.message}
            onChange={(event) => update('message', event.target.value)}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={
              errors.message ? 'enquiry-message-error' : undefined
            }
          />
          {errors.message && (
            <small className="field-error" id="enquiry-message-error">
              {errors.message}
            </small>
          )}
        </div>
        {(error || errors.form) && (
          <p className="office-error" role="alert">
            {error || errors.form}
          </p>
        )}
        <div className="connection-form-actions">
          <button
            type="button"
            className="underlink"
            onClick={(event) => persist(event, true)}
          >
            Save draft
          </button>
          <button type="button" className="btn outline" onClick={dismiss}>
            Cancel
          </button>
          <button type="submit" className="btn dark">
            Submit enquiry
          </button>
        </div>
      </form>
    </Dialog>
  )
}
