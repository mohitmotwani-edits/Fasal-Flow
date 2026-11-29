import { useEffect, useRef } from 'react'
import { fallbackPhoto } from '@/assets/photos'
import { formatDate, formatNumber, priceLabel } from './demoData'
export function CropPhoto({ src, alt, ...props }) {
  const resolved = src?.startsWith('sample:')
    ? fallbackPhoto(src.slice(7))
    : src
  return (
    <img
      {...props}
      src={resolved}
      alt={alt}
      onError={(event) => {
        const backup = fallbackPhoto('harvest')
        if (event.currentTarget.getAttribute('src') !== backup)
          event.currentTarget.src = backup
      }}
    />
  )
}
export function PageHeading({
  eyebrow = 'Farm Office',
  title,
  children,
  action,
}) {
  return (
    <div className="office-heading">
      <div>
        <p className="office-eyebrow">{eyebrow}</p>
        <h1 tabIndex="-1">{title}</h1>
        {children && <p className="office-subtitle">{children}</p>}
      </div>
      {action}
    </div>
  )
}
export function Dialog({ title, children, dismiss }) {
  const ref = useRef(null)
  useEffect(() => {
    const opener = document.activeElement
    const dialog = ref.current
    dialog.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
      if (opener?.isConnected) opener.focus()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className="office-dialog"
      aria-labelledby="office-dialog-title"
      onCancel={dismiss}
      onClick={(event) => {
        if (event.target === ref.current) dismiss()
      }}
    >
      <div>
        <h2 id="office-dialog-title">{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
export function ListingRow({ listing, actions }) {
  return (
    <article className="office-lot">
      <CropPhoto src={listing.photos[0]} alt={listing.crop} loading="lazy" />
      <div className="lot-name">
        <span
          className={
            'office-status ' + (listing.status === 'Sold' ? 'sold' : '')
          }
        >
          {listing.status}
        </span>
        <h3>{listing.crop}</h3>
        <p>
          {listing.variety} · {listing.location}
        </p>
        <small>{listing.sample ? 'Sample listing' : 'Demo listing'}</small>
      </div>
      <dl>
        <div>
          <dt>Available quantity</dt>
          <dd>
            {formatNumber(listing.quantity)} {listing.unit}
          </dd>
        </div>
        <div>
          <dt>Asking price</dt>
          <dd>{priceLabel(listing)}</dd>
        </div>
        <div>
          <dt>Harvested</dt>
          <dd>{formatDate(listing.harvestDate)}</dd>
        </div>
      </dl>
      {actions && <div className="lot-actions">{actions}</div>}
    </article>
  )
}
