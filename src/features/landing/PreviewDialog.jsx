import Photo from './Photo'
import { useEffect, useRef } from 'react'
import { notices } from './data'
export default function PreviewDialog({ content, onDismiss }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = prev
    }
  }, [])
  const lot = typeof content === 'object' ? content : null
  const [title, message] = lot ? [lot.name, null] : notices[content]
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={onDismiss}
      onClick={(e) => {
        if (e.target === ref.current) onDismiss()
      }}
    >
      <div className="dialog-content">
        <button
          className="dialog-close"
          aria-label="Close dialog"
          onClick={onDismiss}
          autoFocus
        >
          ×
        </button>
        {lot && (
          <Photo className="dialog-image" name={lot.image} alt={lot.name} />
        )}
        <p className="eyebrow">{lot ? 'Sample data' : 'FasalFlow'}</p>
        <h2 id="dialog-title">{title}</h2>
        {lot ? (
          <>
            <p>
              {lot.location} · {lot.category}
            </p>
            <dl className="detail-facts">
              {[
                ['Available quantity', lot.quantity],
                ['Illustrative asking price', lot.price],
                ['Availability', lot.availability],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="sample-note">
              Fictional demonstration listing. Prices and availability are
              illustrative.
            </p>
          </>
        ) : (
          <p>{message}</p>
        )}
        {!lot && ['join', 'signin', 'farmer'].includes(content) && (
          <a
            href={content === 'farmer' ? '#journey' : '#marketplace'}
            className="btn dark"
            onClick={onDismiss}
          >
            {content === 'farmer' ? 'See the journey' : 'Explore marketplace'}
          </a>
        )}
      </div>
    </dialog>
  )
}
